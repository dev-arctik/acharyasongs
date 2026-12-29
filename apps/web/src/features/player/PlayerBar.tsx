// apps/web/src/features/player/PlayerBar.tsx
// The mini player. Rendered as a sibling of the router outlet, never inside a route, so it and
// the audio it reflects survive navigation.
//
// Two layouts, because the two contexts want different things:
//
//   Phone    identity ······································· play
//            One control. The thumb is busy scrolling and the bar is 56px tall; anything more
//            makes every target too small to hit. Everything else lives in the full player.
//
//   Desktop  identity ·········· transport + scrubber ·········· lyrics / queue
//            Three zones. There is no thumb-reach constraint and no second screen to open, so
//            the controls belong here rather than behind a tap. The transport is centred on the
//            viewport rather than floated left, so it lands in the same place regardless of how
//            long the song's title happens to be.

import { useState } from "react";

import { LyricsIcon, NextIcon, PauseIcon, PlayIcon, PreviousIcon, QueueIcon, RepeatIcon, ShuffleIcon } from "../../components/icons";
import CoverArt from "../../components/containment/CoverArt";
import IconButton from "../../components/actions/IconButton";
import NowPlaying, { type Panel } from "./NowPlaying";
import { clock, spoken, usePlayer, usePlayerProgress } from "@acharyasongs/client";

function PlayerBar() {
  const {
    queue, current, status, toggle, next, previous, seek,
    canGoNext, sleep, toggleRepeat, toggleShuffle,
  } = usePlayer();
  const { positionSec, durationSec } = usePlayerProgress();
  /** False when closed; otherwise the panel the full player opens on (null = artwork). */
  const [expanded, setExpanded] = useState<Panel | false>(false);

  if (!current) return null;

  const playing = status === "playing";
  // On a phone the bar is all the listener sees, so a failed recording has to say so here, not only inside the full player.
  const failed = status === "error";
  const known = durationSec !== null && durationSec > 0;
  const pct = known ? (positionSec / durationSec) * 100 : 0;
  const repeatLabel =
    queue.repeat === "off" ? "Repeat off" : queue.repeat === "all" ? "Repeat queue" : "Repeat this song";

  const PlayPause = (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? `Pause ${current.songTitle}` : `Play ${current.songTitle}`}
      aria-busy={status === "loading"}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-canvas transition-transform duration-[90ms] ease-press active:scale-[0.96]"
    >
      {playing ? <PauseIcon /> : <PlayIcon />}
    </button>
  );

  return (
    <>
      <aside
        aria-label="Now playing"
        className="fixed inset-x-0 bottom-14 z-40 border-t border-border bg-surface-raised md:bottom-0"
      >
        {/* Announced once, politely — assertive would interrupt a screen reader mid-verse. */}
        <p aria-live="polite" className="sr-only">
          {playing ? `Playing ${current.songTitle}, sung by ${current.recording.performerName}` : ""}
          {failed ? `Could not play ${current.songTitle}` : ""}
        </p>

        {/* A hairline of progress for the phone layout, which has no room for a scrubber. */}
        <div aria-hidden="true" className="h-0.5 w-full bg-surface-hover md:hidden">
          <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
        </div>

        <div className="flex items-center gap-2 px-2 py-2 md:grid md:grid-cols-[1fr_minmax(0,2fr)_1fr] md:gap-4 md:px-4">
          {/* Zone 1 — identity */}
          <button
            type="button"
            onClick={() => setExpanded(null)}
            aria-label={`Open the player for ${current.songTitle}`}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-md p-1 text-left md:flex-none"
          >
            <CoverArt id={current.songSlug} label={current.songTitle} theme={current.theme} size="sm" />
            <span className="min-w-0">
              <span className="block truncate text-h3 text-ink">{current.songTitle}</span>
              {failed ? (
                <span className="block truncate text-caption text-danger">
                  Couldn’t load · {current.recording.performerName}
                </span>
              ) : (
                <span className="block truncate text-caption text-muted">
                  {sleep ? "Sleep timer on · " : ""}
                  {current.recording.performerName}
                </span>
              )}
            </span>
          </button>

          {/* Zone 2 — transport and scrubber, centred on the viewport */}
          <div className="hidden min-w-0 flex-col items-center gap-1 md:flex">
            <div className="flex items-center gap-1">
              <IconButton
                label={queue.shuffled ? "Shuffle on" : "Shuffle off"}
                onClick={toggleShuffle}
                tone={queue.shuffled ? "accent" : "default"}
              >
                <ShuffleIcon size="sm" />
              </IconButton>
              <IconButton label="Previous song" onClick={previous}>
                <PreviousIcon size="sm" />
              </IconButton>
              {PlayPause}
              <IconButton label="Next song" onClick={next} disabled={!canGoNext}>
                <NextIcon size="sm" />
              </IconButton>
              <IconButton label={repeatLabel} onClick={toggleRepeat} tone={queue.repeat === "off" ? "default" : "accent"}>
                <RepeatIcon size="sm" one={queue.repeat === "one"} />
              </IconButton>
            </div>

            <div className="flex w-full items-center gap-2">
              <span className="w-10 shrink-0 text-right text-caption tabular-nums text-muted">
                {clock(positionSec)}
              </span>
              {known ? (
                <input
                  type="range"
                  min={0}
                  max={durationSec}
                  step={1}
                  value={Math.min(positionSec, durationSec)}
                  onChange={(e) => seek(Number(e.target.value))}
                  aria-label={`Seek within ${current.songTitle}`}
                  aria-valuetext={`${spoken(positionSec)} of ${spoken(durationSec)}`}
                  className="min-w-0 flex-1 accent-accent"
                />
              ) : (
                // No duration metadata means nothing honest to scrub against, so the track shows
                // as indeterminate rather than pretending to a position it cannot know.
                <span aria-hidden="true" className="h-1 min-w-0 flex-1 rounded-pill bg-surface-hover" />
              )}
              <span className="w-10 shrink-0 text-caption tabular-nums text-muted">
                {known ? clock(durationSec) : "--:--"}
              </span>
            </div>
          </div>

          {/* Zone 3 — what to look at while it plays */}
          <div className="hidden items-center justify-end gap-1 md:flex">
            <IconButton label="Show the lyrics" onClick={() => setExpanded("lyrics")}>
              <LyricsIcon size="sm" />
            </IconButton>
            <IconButton label="Show the queue" onClick={() => setExpanded("queue")}>
              <QueueIcon size="sm" />
            </IconButton>
          </div>

          {/* Phone: the single control. */}
          <div className="md:hidden">{PlayPause}</div>
        </div>
      </aside>

      {expanded !== false && <NowPlaying initialPanel={expanded} onClose={() => setExpanded(false)} />}
    </>
  );
}

export default PlayerBar;
