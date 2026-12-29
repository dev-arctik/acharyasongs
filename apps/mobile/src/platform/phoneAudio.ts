// apps/mobile/src/platform/phoneAudio.ts
// The phone's one player, behind the shared AudioEngine and NowPlayingControls. It plays through expo-audio, which keeps going with the screen off as long as the lock-screen controls are active.
// Android shows Next and Previous only for a playlist, and then changes track natively. So the song sits between two silent clips, and arriving at one is passed on as that request (core readLanding); PlayerProvider then decides what plays.
// The same native playlist is kept for the life of the app: replacing it in the background could end the service that keeps playback alive, and Android would not let it start again.

import { createAudioPlaylist, setAudioModeAsync, type AudioPlaylist, type AudioPlaylistStatus } from "expo-audio";

import type { AudioEngine, AudioEngineEvents, NowPlayingActions, NowPlayingControls, NowPlayingTrack } from "@acharyasongs/client";
import { answerStop, isStopped, readLanding, SONG_POSITION } from "@acharyasongs/core";

import { artworkFile } from "./artworkFile";

const UPDATE_MS = 250;
const AFTER_SONG = SONG_POSITION + 1;
/** If nothing new starts this soon after the song is left (the sleep timer, the last song), the player goes back to it, so Play on the lock screen plays the song and not the silence. */
const PARK_MS = 1500;

// eslint-disable-next-line @typescript-eslint/no-require-imports
const SILENCE: number = require("../../assets/silence.wav");

// Persistent focus: this is the listener's music, so another app's music should stop rather than wait to come back.
void setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: "doNotMixPersistent" });

let playlist: AudioPlaylist | null = null;
let events: AudioEngineEvents | null = null;
let loadedUrl: string | null = null;
/** The native player cannot be restarted from here after an error or a stop, so the next load or play replaces it. */
let broken = false;
/** Whether this play has already been started again after a stop nobody asked for. */
let restarted = false;
/** When the sound last began, by the wall clock. */
let soundingSinceMs = 0;

let positionSec = 0;
let durationSec: number | null = null;
/** What was asked for, as opposed to `sounding`, which is false while it loads. */
let wantsPlay = false;
let sounding = false;
let finished = false;
/** On one of the silent clips. */
let away = false;
let parkTimer: ReturnType<typeof setTimeout> | undefined;

let track: NowPlayingTrack | null = null;
let actions: NowPlayingActions | null = null;
/** Whether the lock screen currently offers Next; null when it shows nothing. */
let shownNext: boolean | null = null;

function reset(url: string | null) {
  clearTimeout(parkTimer);
  loadedUrl = url;
  positionSec = 0;
  durationSec = null;
  wantsPlay = sounding = finished = away = restarted = false;
}

/** With nothing to go to, the clip after the song is removed, so the system hides its Next button. */
function syncNext() {
  if (!playlist || away) return;
  const offered = playlist.trackCount > AFTER_SONG;
  const wanted = actions?.next != null;
  if (wanted && !offered) playlist.insert({ uri: playlist.sources[0]!.uri }, AFTER_SONG);
  else if (!wanted && offered) playlist.remove(AFTER_SONG);
}

function showOnLockScreen() {
  if (!playlist || !track) return;
  const metadata = { title: track.title, artist: track.artist, albumTitle: track.album, artworkUrl: artworkFile(track.artworkUrl) };
  const next = actions?.next != null;
  if (shownNext === next) {
    playlist.updateLockScreenMetadata(metadata);
  } else {
    playlist.setActiveForLockScreen(true, metadata, { showNextTrack: next, showPreviousTrack: true });
    shownNext = next;
  }
}

/** Back from a silent clip to the start of the song. */
function returnToSong() {
  clearTimeout(parkTimer);
  if (!playlist || !away) return;
  playlist.skipTo(SONG_POSITION);
  away = false;
  syncNext();
}

function songEnded() {
  sounding = wantsPlay = false;
  finished = true;
  events?.onPaused();
  events?.onEnded();
}

function onLeftSong(index: number) {
  away = true;
  parkTimer = setTimeout(() => {
    playlist?.pause();
    returnToSong();
  }, PARK_MS);
  const landing = readLanding(index, positionSec, durationSec);
  if (landing === "ended") songEnded();
  else if (landing === "next") actions?.next?.();
  else actions?.previous();
}

/** Starts playing, on a new player if the old one can no longer play. */
function startPlaying(url: string) {
  if (broken) {
    replacePlaylist(url);
    // The network may have dropped halfway through a long kirtan, so it carries on from there.
    if (positionSec > 0) void playlist?.seekTo(positionSec);
  }
  returnToSong();
  if (finished) void playlist?.seekTo(0);
  finished = false;
  wantsPlay = true;
  playlist?.play();
}

function onStopped(url: string) {
  broken = true;
  const heardForSec = sounding ? (Date.now() - soundingSinceMs) / 1000 : null;
  if (answerStop({ wantsPlay, heardForSec, restarted }) === "restart") {
    restarted = true;
    if (sounding) events?.onWaiting();
    sounding = false;
    startPlaying(url);
    return;
  }
  const wasActive = wantsPlay || sounding;
  sounding = wantsPlay = false;
  if (wasActive) events?.onPaused();
}

function onStatus(source: AudioPlaylist, status: AudioPlaylistStatus & { error?: unknown }) {
  if (source !== playlist || !loadedUrl) return;
  if (status.error) {
    broken = true;
    sounding = wantsPlay = false;
    events?.onError();
    return;
  }
  if (broken) {
    // Play on the lock screen does restart it, without this app being asked.
    if (!source.playing) return;
    broken = false;
  }
  // Read live rather than from the event, which may have been sent before the last load and describe the previous song.
  const now = source.currentStatus;
  if (isStopped(now)) {
    onStopped(loadedUrl);
    return;
  }
  if (now.currentIndex !== SONG_POSITION) {
    if (!away) onLeftSong(now.currentIndex);
    return;
  }
  away = false;

  if (now.isLoaded && now.duration > 0 && now.duration !== durationSec) {
    durationSec = now.duration;
    events?.onDuration(durationSec);
  }
  if (status.didJustFinish && !finished && readLanding(AFTER_SONG, now.currentTime, durationSec) === "ended") {
    songEnded();
    return;
  }

  const soundingNow = now.playing && !now.isBuffering;
  if (soundingNow && !sounding) {
    sounding = wantsPlay = true;
    finished = false;
    soundingSinceMs = Date.now();
    positionSec = now.currentTime;
    events?.onPlaying();
  } else if (!soundingNow && sounding) {
    sounding = false;
    if (now.isBuffering) {
      events?.onWaiting();
    } else {
      wantsPlay = false;
      events?.onPaused();
    }
  }
  if (now.currentTime !== positionSec) {
    positionSec = now.currentTime;
    events?.onTime(positionSec);
  }
}

function openPlaylist(url: string) {
  const opened = createAudioPlaylist({ sources: [SILENCE, { uri: url }, SILENCE], updateInterval: UPDATE_MS });
  opened.skipTo(SONG_POSITION);
  opened.addListener("playlistStatusUpdate", (status) => onStatus(opened, status));
  return opened;
}

function replacePlaylist(url: string) {
  const old = playlist;
  playlist = openPlaylist(url);
  broken = false;
  if (!old) return;
  // The lock screen moves to the new player before the old one goes, so the service never stops in between.
  shownNext = null;
  syncNext();
  showOnLockScreen();
  old.destroy();
  old.release();
}

export const phoneAudio: AudioEngine = {
  subscribe: (next) => {
    events = next;
    return () => {
      if (events === next) events = null;
    };
  },
  url: () => loadedUrl,
  load: (url) => {
    reset(url);
    if (playlist && !broken) {
      // The new song goes in beside the old one before that is removed, because an emptied playlist stops the player.
      playlist.insert({ uri: url }, AFTER_SONG);
      playlist.skipTo(AFTER_SONG);
      playlist.remove(SONG_POSITION);
      return;
    }
    replacePlaylist(url);
  },
  play: async () => {
    if (!playlist || !loadedUrl) return;
    restarted = false;
    startPlaying(loadedUrl);
  },
  pause: () => {
    wantsPlay = false;
    playlist?.pause();
    // While it is still loading the native side has no change to report.
    if (!sounding) events?.onPaused();
  },
  unload: () => {
    playlist?.pause();
    reset(null);
  },
  seek: (to) => {
    if (!playlist) return;
    returnToSong();
    finished = false;
    positionSec = to;
    // A failed player has nowhere to seek; `play` starts its replacement from here.
    if (!broken) void playlist.seekTo(to);
    events?.onTime(to);
  },
  positionSec: () => positionSec,
  durationSec: () => durationSec,
  paused: () => !wantsPlay,
  playbackRate: () => 1,
};

export const phoneNowPlaying: NowPlayingControls = {
  show: (shown, wired) => {
    track = shown;
    actions = wired;
    syncNext();
    showOnLockScreen();
    // The lock screen itself is left alone: the next song's `show` follows at once, and taking it down between songs would stop background playback.
    return () => {
      if (actions === wired) actions = null;
    };
  },
  setState: (state) => {
    // Playing and paused are read from the player itself; only "nothing loaded" has to be said.
    if (state !== "none" || shownNext === null) return;
    track = null;
    shownNext = null;
    playlist?.clearLockScreenControls();
  },
};
