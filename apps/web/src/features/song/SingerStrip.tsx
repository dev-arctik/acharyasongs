// apps/web/src/features/song/SingerStrip.tsx
// The voices available for this song, as a row you scroll through and tap to switch.
// A song here is not one track with one artist — it is one composition with up to fifteen
// performances, so choosing a voice is the primary action, not a hidden menu.

import { Link } from "react-router";
import { anotherVoice, countOf, rankRecordings, recordingLabels, recordingTakes, explainRank, type Performer, type Recording, type Song } from "@acharyasongs/core";
import { useListener, usePlayer } from "@acharyasongs/client";

import Button from "../../components/actions/Button";
import CoverArt from "../../components/containment/CoverArt";
import Banner from "../../components/communication/Banner";
import { PauseIcon, PlayIcon } from "../../components/icons";

interface Props {
  song: Song;
  performers: ReadonlyMap<string, Performer>;
}

function SingerStrip({ song, performers }: Props) {
  const { prefs } = useListener();
  const { playItem, isCurrent, status, toggle } = usePlayer();

  if (song.recordings.length === 0) {
    return <Banner>No recordings of this song yet — the lyrics below are complete.</Banner>;
  }

  const ranked = rankRecordings(song.recordings, prefs, { performers, songSlug: song.slug });
  const labels = recordingLabels(song.recordings);
  const takes = recordingTakes(song.recordings);
  const why = explainRank(ranked[0]!);
  // Only on a song the listener already knows in some voice: the invitation is to hear it differently, not a recommendation out of nowhere.
  const tryNext = anotherVoice(ranked, prefs, song.slug);

  const play = (recording: Recording) =>
    playItem({
      recording,
      songSlug: song.slug,
      songTitle: song.title,
      bookName: song.book?.bookName ?? null,
      theme: song.theme,
    });

  return (
    <section aria-labelledby="singers-heading">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="singers-heading" className="shrink-0 whitespace-nowrap text-h2 text-ink">
          {countOf(song.recordings.length, "voice")}
        </h2>
        {why && <p className="truncate text-caption text-muted">{why}</p>}
      </div>

      <ul className="mt-3 flex list-none gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {ranked.map(({ recording }) => {
          const active = isCurrent(recording.id);
          const label = labels.get(recording.id) ?? recording.performerName;
          const take = takes.get(recording.id) ?? null;
          return (
            <li key={recording.id} className="w-24 shrink-0">
              <button
                type="button"
                onClick={() =>
                  // The active voice pauses and resumes, matching the Pause icon it shows; any other voice starts from the top.
                  active ? toggle() : play(recording)
                }
                aria-label={`${active && status === "playing" ? "Pause" : "Play"} ${song.title}, sung by ${label}`}
                aria-busy={active && status === "loading"}
                className="group relative block w-full"
              >
                <CoverArt
                  id={recording.performerId}
                  label={recording.performerName}
                  kind="person"
                  shape="circle"
                  fill
                  className={active ? "ring-2 ring-accent" : ""}
                />
                {/* Two recordings by one singer look like a duplicate row unless the take is
                    visible, and the name truncates long before a suffix would show. */}
                {take !== null && (
                  <span className="absolute right-0 top-0 grid size-6 place-items-center rounded-full border border-surface bg-surface-raised text-overline font-semibold text-ink">
                    {take}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 grid place-items-center rounded-full bg-canvas/55 text-h1 text-ink opacity-0 transition-opacity group-hover:opacity-100"
                >
                  {active && status === "playing" ? <PauseIcon size="lg" /> : <PlayIcon size="lg" />}
                </span>
              </button>

              <Link
                to={`/performers/${recording.performerId}`}
                className="mt-2 block text-center text-caption text-muted hover:text-ink"
              >
                <span className="line-clamp-2">{recording.performerName}</span>
              </Link>

              {/* Playing state is never colour alone — WCAG 1.4.1. */}
              {active && (
                <span className="mt-0.5 block text-center text-overline uppercase tracking-wide text-accent">
                  Playing
                </span>
              )}
            </li>
          );
        })}
      </ul>

      {tryNext && !isCurrent(tryNext.id) && (
        <Button variant="ghost" size="sm" className="mt-1 -ml-3" onClick={() => play(tryNext)}>
          <PlayIcon size="sm" />
          Hear it sung by {tryNext.performerName}
        </Button>
      )}
    </section>
  );
}

export default SingerStrip;
