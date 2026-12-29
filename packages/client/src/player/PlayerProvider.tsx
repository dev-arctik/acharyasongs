// packages/client/src/player/PlayerProvider.tsx
// The app's one player, mounted above the navigation so playback survives moving between screens.
// Queue transitions live in packages/core and are tested there. This file owns what is left and shared by both apps: when to load and start, the sleep timer, and measuring what was really listened to.
// Sound and the lock screen come from the AudioEngine and NowPlayingControls each app passes in, so nothing here touches a browser or a phone directly.
// Progress lives in its own context: time updates arrive roughly four times a second, and putting position in the main context would re-render the whole tree at that rate.

import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode,
} from "react";

import {
  classifyListen, cycleRepeat, listenedInTick, emptyQueue, endTrack, extendQueue as extendQueueIn, hasNext, jumpTo, playNext as playNextIn,
  addToQueue as addToQueueIn, previousQueue, queueCurrent, removeAt, setShuffle, skipNext, startQueue, switchVoice,
  type ListenEnd, type ListenOutcome, type Queue, type QueueItem, type QueueSource, type QueueStep, type Recording, type RepeatMode,
} from "@acharyasongs/core";

import { songPictureUrl } from "../data/covers";
import type { AudioEngine, AudioEngineEvents, NowPlayingControls } from "./audioEngine";

export type { QueueItem };

export type PlayerStatus = "idle" | "loading" | "playing" | "paused" | "error";

/** A sleep timer is either a wall-clock deadline or "stop when this track finishes". */
export type Sleep = { kind: "at"; endsAt: number } | { kind: "end-of-track" } | null;

export interface PlayerApi {
  queue: Queue;
  current: QueueItem | null;
  status: PlayerStatus;
  error: string | null;
  sleep: Sleep;
  /** Seconds left on a wall-clock sleep timer; null when there is none. */
  sleepRemaining: number | null;
  playQueue: (items: QueueItem[], source: QueueSource | null, startAt?: number) => void;
  playItem: (item: QueueItem, source?: QueueSource | null) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  skipBy: (seconds: number) => void;
  seek: (seconds: number) => void;
  jumpToIndex: (i: number) => void;
  /** The song playing now, sung by someone else. The queue behind it stays. */
  switchVoice: (recording: Recording) => void;
  queueNext: (item: QueueItem) => void;
  queueLast: (item: QueueItem) => void;
  /** The next batch of a Play all that is still loading; ignored if the listener has since started something else. */
  extendQueue: (items: QueueItem[], source: QueueSource) => void;
  /** Whether the queue playing now is still the one started with this source, read live so a loader running in the background can stop as soon as it is not. */
  isQueueFrom: (source: QueueSource) => boolean;
  removeFromQueue: (i: number) => void;
  toggleRepeat: () => void;
  /** Shuffle is a mode, like repeat: it stays as the listener left it when something else starts. */
  toggleShuffle: () => void;
  setSleep: (s: Sleep) => void;
  stop: () => void;
  isCurrent: (recordingId: string) => boolean;
  canGoNext: boolean;
}

interface Progress {
  positionSec: number;
  /** Null until the engine reports it — the corpus carries no durations, so this is genuinely unknown. */
  durationSec: number | null;
}

const PlayerContext = createContext<PlayerApi | null>(null);
const ProgressContext = createContext<Progress>({ positionSec: 0, durationSec: null });

export function usePlayer(): PlayerApi {
  const api = useContext(PlayerContext);
  if (!api) throw new Error("usePlayer must be used inside <PlayerProvider>");
  return api;
}

export const usePlayerProgress = (): Progress => useContext(ProgressContext);

/** How far ±skip moves. Kirtans run past seven minutes, so 15s is too fine to be useful. */
export const SKIP_SECONDS = 20;

interface Props {
  /** Must be the same object for the life of the app; a new one would be a second player. */
  engine: AudioEngine;
  nowPlaying: NowPlayingControls;
  children: ReactNode;
  onPlayed?: (performerId: string, songSlug: string) => void;
  /** A play judged as a listen or a skip (core classifyListen). Neutral plays are not reported. */
  onListen?: (performerId: string, songSlug: string, outcome: ListenOutcome) => void;
}

/** The play under way: real playing time so far, not the playhead, so seeking ahead is not mistaken for listening. */
interface ListenSession {
  item: QueueItem;
  listenedSec: number;
  lastPosSec: number;
  /** Wall-clock time of the last playhead reading, to tell a seek from playback the platform reported late (core listenedInTick). */
  lastWallMs: number;
  /** False until audio actually plays; a recording that never loads is not a verdict on anything. */
  started: boolean;
  /** Set once the listen has been reported, so it counts the moment it crosses the threshold and never twice. */
  reported: boolean;
}

/**
 * The queue plus a start counter, in one state so a transition and its "start playing" request are applied together.
 * Audio used to start only when the URL changed, so replaying the same recording (Play after it ended, a one-song queue on repeat, Next that wraps) did nothing.
 */
interface Deck {
  queue: Queue;
  /** Bumped by every explicit request to start the current track, from its beginning. */
  starts: number;
}

const newSession = (item: QueueItem): ListenSession => ({ item, listenedSec: 0, lastPosSec: 0, lastWallMs: 0, started: false, reported: false });

export function PlayerProvider({ engine, nowPlaying, children, onPlayed, onListen }: Props) {
  const [deck, setDeck] = useState<Deck>(() => ({ queue: emptyQueue(), starts: 0 }));
  const { queue, starts } = deck;
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress>({ positionSec: 0, durationSec: null });
  const [sleep, setSleep] = useState<Sleep>(null);
  const [sleepRemaining, setSleepRemaining] = useState<number | null>(null);

  const current = queueCurrent(queue);
  const currentUrl = current?.recording.url ?? null;

  // The latest queue, for callers whose closures outlive a render (a Play all still loading after its page has gone).
  const queueRef = useRef(queue);
  queueRef.current = queue;

  /** The track whose first `playing` event should count as a play. A failed load never gets there, so it is never counted (B13). */
  const pendingPlayRef = useRef<QueueItem | null>(null);

  const sessionRef = useRef<ListenSession | null>(null);
  // Held in a ref so a new callback from the parent does not re-run the playback effects.
  const onListenRef = useRef(onListen);
  onListenRef.current = onListen;

  /** Judges the play that is ending, once. `end` says how it ended: only moving on to another track can make it a skip. */
  const finishListen = useCallback((end: ListenEnd) => {
    const s = sessionRef.current;
    sessionRef.current = null;
    if (!s || !s.started || s.reported) return;
    const outcome = classifyListen(s.listenedSec, engine.durationSec(), end);
    if (outcome !== "neutral") onListenRef.current?.(s.item.recording.performerId, s.item.songSlug, outcome);
  }, [engine]);

  /** Edits that do not ask for playback: shuffle, repeat, removing an item. A changed URL still loads, below. */
  const setQueue = useCallback((edit: (q: Queue) => Queue) => {
    setDeck((d) => ({ ...d, queue: edit(d.queue) }));
  }, []);

  /** Transitions that may start the current track: core says whether, so a same-URL replay is not lost. */
  const step = useCallback((move: (q: Queue) => QueueStep) => {
    setDeck((d) => {
      const { queue: q, play } = move(d.queue);
      return { queue: q, starts: play ? d.starts + 1 : d.starts };
    });
  }, []);

  const playFrom = useCallback((item: QueueItem) => {
    setStatus("loading");
    engine.play().catch(() => {
      // Something else has been loaded since, so this failure is not about what is playing now (B11).
      if (engine.url() !== item.recording.url) return;
      setStatus("error");
      setError(`Could not play the recording by ${item.recording.performerName}.`);
    });
  }, [engine]);

  // A new URL loads it; an explicit start request plays the current track from its beginning even when the URL is unchanged.
  // Not keyed on the queue object, or toggling repeat or shuffle would restart the song.
  useEffect(() => {
    if (!currentUrl || !current) return;
    // Restarting the same recording is hearing it again, not moving away from it, so it can never be a skip.
    const previous = sessionRef.current;
    finishListen(previous && previous.item.recording.id === current.recording.id ? "left" : "moved-on");
    sessionRef.current = newSession(current);
    if (engine.url() !== currentUrl) {
      engine.load(currentUrl);
      setProgress({ positionSec: 0, durationSec: null });
    } else {
      engine.seek(0);
    }
    setError(null);
    pendingPlayRef.current = current;
    playFrom(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUrl, starts]);

  const playQueue = useCallback((items: QueueItem[], source: QueueSource | null, startAt = 0) => {
    step((q) => ({ queue: startQueue(items, source, q.repeat, startAt, q.shuffled), play: items.length > 0 }));
  }, [step]);

  const playItem = useCallback((item: QueueItem, source: QueueSource | null = null) => {
    step((q) => ({ queue: startQueue([item], source ?? { kind: "song", label: item.songTitle }, q.repeat, 0, q.shuffled), play: true }));
  }, [step]);

  const resume = useCallback(() => {
    if (current && engine.paused()) playFrom(current);
  }, [engine, current, playFrom]);

  const pause = useCallback(() => engine.pause(), [engine]);

  const toggle = useCallback(() => {
    if (engine.paused()) resume();
    else pause();
  }, [engine, resume, pause]);

  const next = useCallback(() => step(skipNext), [step]);

  const previous = useCallback(() => {
    step((q) => {
      const { queue: moved, restart } = previousQueue(q, engine.positionSec());
      return { queue: moved, play: restart || moved !== q };
    });
  }, [engine, step]);

  const seek = useCallback((seconds: number) => {
    if (engine.durationSec() !== null) engine.seek(seconds);
  }, [engine]);

  const skipBy = useCallback((seconds: number) => {
    const max = engine.durationSec() ?? Number.MAX_SAFE_INTEGER;
    engine.seek(Math.max(0, Math.min(max, engine.positionSec() + seconds)));
  }, [engine]);

  const stop = useCallback(() => {
    finishListen("left");
    engine.unload();
    setQueue(() => emptyQueue());
    setStatus("idle");
    setError(null);
    setSleep(null);
    setProgress({ positionSec: 0, durationSec: null });
  }, [engine, finishListen, setQueue]);

  /* ---- sleep timer ---- */

  useEffect(() => {
    if (!sleep || sleep.kind !== "at") {
      setSleepRemaining(null);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.round((sleep.endsAt - Date.now()) / 1000));
      setSleepRemaining(left);
      if (left === 0) {
        engine.pause();
        setSleep(null);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [engine, sleep]);

  /* ---- lock screen, headset and media keys: most reading happens on a phone, often with the screen off ---- */

  useEffect(() => {
    if (!current) return;
    return nowPlaying.show(
      {
        title: current.songTitle,
        artist: current.recording.performerName,
        album: current.bookName ?? "AcharyaSongs",
        // The same picture the app shows.
        artworkUrl: songPictureUrl(current.songSlug, current.theme),
      },
      // Play and pause are separate on purpose: a headset "pause" arriving while already paused used to go through toggle() and start playback.
      { play: resume, pause, stop, next: hasNext(queue) ? next : null, previous, seek, skipBy },
    );
  }, [nowPlaying, current, queue, resume, pause, stop, next, previous, seek, skipBy]);

  // The OS shows its own play/pause state; without this it stayed "none" and lock-screen controls could disagree with the app.
  useEffect(() => {
    nowPlaying.setState(!current ? "none" : status === "playing" || status === "loading" ? "playing" : "paused");
  }, [nowPlaying, current, status]);

  /* ---- what the engine reports ---- */

  const events: Required<AudioEngineEvents> = {
    onPlaying: () => {
      setStatus("playing");
      setError(null);
      // Counted once per start, and only once audio actually plays.
      const played = pendingPlayRef.current;
      pendingPlayRef.current = null;
      if (played) onPlayed?.(played.recording.performerId, played.songSlug);
      // A track replayed after it ended (play pressed again, or its singer tapped again) restarts without a new start, so it gets its own session here; otherwise replays were never counted.
      if (!sessionRef.current && current) sessionRef.current = newSession(current);
      // Every resume restarts the measurement, so time spent paused or buffering is never counted as listening.
      const s = sessionRef.current;
      if (s) {
        s.started = true;
        s.lastPosSec = engine.positionSec();
        s.lastWallMs = performance.now();
      }
    },
    onPaused: () => setStatus((s) => (s === "error" ? s : "paused")),
    onWaiting: () => setStatus("loading"),
    onTime: (positionSec) => {
      setProgress((p) => ({ ...p, positionSec }));
      const s = sessionRef.current;
      if (!s?.started || engine.paused()) return;
      const wallMs = performance.now();
      s.listenedSec += listenedInTick(positionSec - s.lastPosSec, (wallMs - s.lastWallMs) / 1000, engine.playbackRate());
      s.lastPosSec = positionSec;
      s.lastWallMs = wallMs;
      // Count the listen the moment it qualifies, so closing the app half-way through a long kirtan does not lose it.
      if (!s.reported && classifyListen(s.listenedSec, engine.durationSec(), "left") === "listened") {
        s.reported = true;
        onListenRef.current?.(s.item.recording.performerId, s.item.songSlug, "listened");
      }
    },
    onDuration: (durationSec) => setProgress((p) => ({ ...p, durationSec })),
    onEnded: () => {
      finishListen("ended");
      if (sleep?.kind === "end-of-track") {
        setSleep(null);
        setStatus("paused");
        return;
      }
      // Auto-advance moves to the next COMPOSITION in the queue. It never switches to a second performance of the same song — hearing it again in another voice is not what "next" means.
      // Core decides whether to keep playing, including a one-song loop.
      step(endTrack);
    },
    onError: () => {
      pendingPlayRef.current = null;
      // A recording that failed is a fact about its host, not about the listener's taste.
      sessionRef.current = null;
      setStatus("error");
      setError(
        current
          ? `The recording by ${current.recording.performerName} could not be loaded. It is hosted elsewhere and may have moved.`
          : "That recording could not be loaded.",
      );
    },
    // Leaving ends the play without judging the voice. A listen that already crossed the threshold was reported when it did.
    onLeave: () => finishListen("left"),
  };

  // Subscribed once for the engine's life and read through a ref, so a render never drops an event between unsubscribing and subscribing again.
  const eventsRef = useRef(events);
  eventsRef.current = events;
  useEffect(() => {
    const unsubscribe = engine.subscribe({
      onPlaying: () => eventsRef.current.onPlaying(),
      onPaused: () => eventsRef.current.onPaused(),
      onWaiting: () => eventsRef.current.onWaiting(),
      onTime: (t) => eventsRef.current.onTime(t),
      onDuration: (d) => eventsRef.current.onDuration(d),
      onEnded: () => eventsRef.current.onEnded(),
      onError: () => eventsRef.current.onError(),
      onLeave: () => eventsRef.current.onLeave(),
    });
    return () => {
      unsubscribe();
      // The engine outlives this component, so sound must not carry on with no player to control it.
      engine.pause();
    };
  }, [engine]);

  const api = useMemo<PlayerApi>(
    () => ({
      queue,
      current,
      status,
      error,
      sleep,
      sleepRemaining,
      playQueue,
      playItem,
      toggle,
      next,
      previous,
      skipBy,
      seek,
      jumpToIndex: (i) => step((q) => ({ queue: jumpTo(q, i), play: i >= 0 && i < q.items.length })),
      switchVoice: (recording) => setQueue((q) => switchVoice(q, recording)),
      queueNext: (item) => setQueue((q) => playNextIn(q, item)),
      queueLast: (item) => setQueue((q) => addToQueueIn(q, item)),
      extendQueue: (items, source) => setQueue((q) => extendQueueIn(q, items, source)),
      isQueueFrom: (source) => queueRef.current.source === source,
      removeFromQueue: (i) => setQueue((q) => removeAt(q, i)),
      toggleRepeat: () => setQueue((q) => ({ ...q, repeat: cycleRepeat(q.repeat) as RepeatMode })),
      toggleShuffle: () => setQueue((q) => setShuffle(q, !q.shuffled)),
      setSleep,
      stop,
      isCurrent: (id) => current?.recording.id === id,
      canGoNext: hasNext(queue),
    }),
    [queue, current, status, error, sleep, sleepRemaining, playQueue, playItem, toggle, next, previous, skipBy, seek, stop, step, setQueue],
  );

  return (
    <PlayerContext.Provider value={api}>
      <ProgressContext.Provider value={progress}>{children}</ProgressContext.Provider>
    </PlayerContext.Provider>
  );
}
