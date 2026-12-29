// apps/web/src/features/player/NowPlaying.tsx
// The full player, expanded from the mini bar — the pattern every listening app converged on,
// because the bar has room for identity but not for control.
//
// Layout follows the hand, not the page. Roughly half of phone use is one-handed and the thumb
// arcs across the bottom third, so frequency of use increases DOWN the screen: dismiss at the
// top where it is deliberately awkward, artwork in the middle where it is looked at and never
// touched, then the scrubber, then the transport large and centred where the thumb rests, then
// the session controls that are set once and forgotten.
//
// Wide screens are not a stretched phone. Past the md breakpoint the artwork and controls hold
// one column and the lyrics take the other, because a lyrics app with half a screen of empty
// canvas is wasting the thing it is for.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";

import { clock, loadSong, SKIP_SECONDS, spoken, useListener, usePlayer, usePlayerProgress } from "@acharyasongs/client";
import { useModal } from "../../hooks/useModal";
import { useMediaQuery, WIDE } from "../../hooks/useMediaQuery";
import CoverArt from "../../components/containment/CoverArt";
import IconButton from "../../components/actions/IconButton";
import {
  ChevronDownIcon, LyricsIcon, NextIcon, PauseIcon, PlayIcon, PreviousIcon, QueueIcon,
  RepeatIcon, SaveIcon, ShuffleIcon, SkipBackIcon, SkipForwardIcon, SleepIcon,
} from "../../components/icons";
import PlayerLyrics from "./PlayerLyrics";
import QueuePanel from "./QueuePanel";
import SleepMenu from "./SleepMenu";

export type Panel = "lyrics" | "queue" | null;

interface Props {
  onClose: () => void;
  /** Which panel to open on; the bar's queue button must open the queue, not the lyrics. */
  initialPanel?: Panel;
}

function NowPlaying({ onClose, initialPanel = null }: Props) {
  const {
    queue, current, status, error, toggle, next, previous, skipBy, seek,
    toggleRepeat, toggleShuffle, sleep, sleepRemaining, canGoNext,
  } = usePlayer();
  const { positionSec, durationSec } = usePlayerProgress();
  const { isLiked, toggleLike } = useListener();
  const [panel, setPanel] = useState<Panel>(initialPanel);
  const [showSleep, setShowSleep] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModal();
  // The panel is mounted in exactly one place for the current width. Hiding a second copy with CSS still mounted both, with two sets of fetches and two "Queue" landmarks.
  const wide = useMediaQuery(WIDE);

  // Focus lands on Close once, on open. It used to sit in the Escape effect below, which re-runs whenever a panel opens, and pulled focus back to Close each time.
  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showSleep) setShowSleep(false);
      else if (panel) setPanel(null);
      else onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, showSleep, panel]);

  if (!current) return null;

  const playing = status === "playing";
  const known = durationSec !== null && durationSec > 0;
  const liked = isLiked(current.songSlug);
  const repeatLabel =
    queue.repeat === "off" ? "Repeat off" : queue.repeat === "all" ? "Repeat queue" : "Repeat this song";
  const togglePanel = (p: Exclude<Panel, null>) => setPanel((v) => (v === p ? null : p));

  // Saved with every singer of the song, as the song page does, so both places weigh a save the same. The song chunk is already cached from starting playback.
  const toggleSave = () => {
    const { songSlug, recording } = current;
    if (liked) return toggleLike(songSlug, []);
    loadSong(songSlug).then(
      (song) => toggleLike(songSlug, song.recordings.map((r) => r.performerId)),
      () => toggleLike(songSlug, [recording.performerId]),
    );
  };

  /* Wide screens always show a panel, because the column would otherwise be empty. Lyrics is
     the default: it is what this app is for. */
  const widePanel: Exclude<Panel, null> = panel ?? "lyrics";

  const PanelBody = (
    <div className="flex min-h-0 flex-1 flex-col">
      {widePanel === "queue" ? (
        <QueuePanel />
      ) : (
        <PlayerLyrics songSlug={current.songSlug} onNavigate={onClose} />
      )}
    </div>
  );

  // Portalled outside #root so the whole app behind it can be made inert (useModal).
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Now playing: ${current.songTitle}`}
      // audit-ignore: this IS the app's dialog rather than a hand-rolled one — it owns role,
      // aria-modal, Esc and initial focus directly above. If a second overlay appears, extract
      // a Dialog primitive rather than suppressing this a second time.
      className="fixed inset-0 z-50 flex flex-col bg-canvas"
    >
      <header className="flex shrink-0 items-center gap-2 px-4 pt-3">
        <IconButton label="Close the player" onClick={onClose} ref={closeRef}>
          <ChevronDownIcon />
        </IconButton>
        <p className="min-w-0 flex-1 truncate text-center text-overline uppercase text-muted">
          {queue.source ? queue.source.label : "Now playing"}
        </p>
        <span className="size-11" aria-hidden="true" />
      </header>

      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-6 md:flex-row md:items-stretch md:px-6">
        {/* Left column on wide screens; the whole screen on a phone. */}
        {/* Scrolls only when the screen is too short for the controls (small phones, landscape, 200% zoom): the art shrinks first, then this scrolls, so no control is ever unreachable. */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:max-w-md">
          {/* On a phone the panel replaces the artwork; on desktop the artwork always stays.
              A size container, so the art can fit whichever of width and height is smaller. */}
          <div className={`min-h-0 flex-1 items-center justify-center overflow-hidden px-6 py-4 [container-type:size] ${panel ? "hidden md:flex" : "flex"}`}>
            <CoverArt
              id={current.songSlug}
              label={current.songTitle}
              theme={current.theme}
              contain
              className="max-w-sm shadow-raised"
            />
          </div>

          {panel && !wide && <div className="flex min-h-0 flex-1 flex-col px-4">{PanelBody}</div>}

          <div className="shrink-0 px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
            <div className="flex items-end gap-3">
              <div className="min-w-0 flex-1">
                <Link to={`/songs/${current.songSlug}`} onClick={onClose} className="block">
                  <h2 className="line-clamp-2 font-verse text-display text-ink">{current.songTitle}</h2>
                </Link>
                <Link
                  to={`/performers/${current.recording.performerId}`}
                  onClick={onClose}
                  className="block truncate text-body text-muted hover:text-ink"
                >
                  {current.recording.performerName}
                </Link>
              </div>
              <IconButton
                label={liked ? `Remove ${current.songTitle} from saved` : `Save ${current.songTitle}`}
                onClick={toggleSave}
                tone={liked ? "accent" : "default"}
              >
                <SaveIcon filled={liked} />
              </IconButton>
            </div>

            {/* Without duration metadata there is nothing honest to scrub against, so this
                degrades to elapsed time rather than faking a position it cannot know. */}
            <div className="mt-5">
              {known ? (
                <>
                  <input
                    type="range"
                    min={0}
                    max={durationSec}
                    step={1}
                    value={Math.min(positionSec, durationSec)}
                    onChange={(e) => seek(Number(e.target.value))}
                    aria-label={`Seek within ${current.songTitle}`}
                    aria-valuetext={`${spoken(positionSec)} of ${spoken(durationSec)}`}
                    className="w-full accent-accent"
                  />
                  <div className="flex justify-between text-caption tabular-nums text-muted">
                    <span>{clock(positionSec)}</span>
                    <span>−{clock(durationSec - positionSec)}</span>
                  </div>
                </>
              ) : (
                <p className="text-center text-caption tabular-nums text-muted">{clock(positionSec)}</p>
              )}
            </div>

            {error && (
              <p role="alert" className="mt-2 text-center text-caption text-danger">
                {error}
              </p>
            )}

            {/* Transport: primary action largest and centred, finer controls stepping outward
                in decreasing frequency of use. */}
            <div className="mt-4 flex items-center justify-center gap-2">
              <IconButton label="Previous song" onClick={previous}>
                <PreviousIcon />
              </IconButton>
              <IconButton label={`Back ${SKIP_SECONDS} seconds`} onClick={() => skipBy(-SKIP_SECONDS)}>
                <SkipBackIcon seconds={SKIP_SECONDS} />
              </IconButton>

              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? `Pause ${current.songTitle}` : `Play ${current.songTitle}`}
                aria-busy={status === "loading"}
                className="mx-2 grid size-16 shrink-0 place-items-center rounded-full bg-ink text-canvas transition-transform duration-[90ms] ease-press active:scale-[0.96]"
              >
                {playing ? <PauseIcon size="lg" /> : <PlayIcon size="lg" />}
              </button>

              <IconButton label={`Forward ${SKIP_SECONDS} seconds`} onClick={() => skipBy(SKIP_SECONDS)}>
                <SkipForwardIcon seconds={SKIP_SECONDS} />
              </IconButton>
              <IconButton label="Next song" onClick={next} disabled={!canGoNext}>
                <NextIcon />
              </IconButton>
            </div>

            {/* Session and view controls — set once, or looked at rather than driven. */}
            <div className="mt-3 flex items-center justify-center gap-3">
              <IconButton
                label={queue.shuffled ? "Shuffle on" : "Shuffle off"}
                onClick={toggleShuffle}
                tone={queue.shuffled ? "accent" : "default"}
              >
                <ShuffleIcon />
              </IconButton>
              <IconButton label={repeatLabel} onClick={toggleRepeat} tone={queue.repeat === "off" ? "default" : "accent"}>
                <RepeatIcon one={queue.repeat === "one"} />
              </IconButton>
              <IconButton
                label={panel === "lyrics" ? "Hide the lyrics" : "Show the lyrics"}
                onClick={() => togglePanel("lyrics")}
                tone={widePanel === "lyrics" ? "accent" : "default"}
              >
                <LyricsIcon />
              </IconButton>
              <IconButton
                label={panel === "queue" ? "Hide the queue" : "Show the queue"}
                onClick={() => togglePanel("queue")}
                tone={widePanel === "queue" ? "accent" : "default"}
              >
                <QueueIcon />
              </IconButton>

              <div className="relative">
                <IconButton
                  label={sleep ? "Change the sleep timer" : "Set a sleep timer"}
                  onClick={() => setShowSleep((v) => !v)}
                  tone={sleep ? "accent" : "default"}
                >
                  <SleepIcon />
                </IconButton>
                {showSleep && <SleepMenu onClose={() => setShowSleep(false)} />}
              </div>
            </div>

            {sleep && (
              <p className="mt-2 text-center text-caption text-accent">
                {sleep.kind === "end-of-track"
                  ? "Stopping at the end of this song"
                  : `Stopping in ${clock(sleepRemaining ?? 0)}`}
              </p>
            )}
          </div>
        </div>

        {/* Right column, wide screens only. */}
        {wide && (
          <div className="flex min-h-0 flex-1 flex-col border-l border-border py-4 pl-6">
            {PanelBody}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default NowPlaying;
