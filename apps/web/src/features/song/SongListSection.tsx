// apps/web/src/features/song/SongListSection.tsx
// The "Songs" section of a singer's or an acarya's page, in all its states. The song list comes from a reverse index loaded separately from the page's hero, so it can be loading or fail on its own.
// It used to render a bare heading with nothing under it in both cases.

import type { Performer, SongSummary } from "@acharyasongs/core";

import LoadError from "../shared/LoadError";
import TrackListSkeleton from "./TrackListSkeleton";
import TrackRow from "./TrackRow";

interface Props {
  status: "loading" | "error" | "ready";
  songs: readonly SongSummary[];
  performers: ReadonlyMap<string, Performer>;
  /** For the error message: "this singer's songs". */
  what: string;
}

function SongListSection({ status, songs, performers, what }: Props) {
  return (
    <section aria-labelledby="songs-heading">
      <h2 id="songs-heading" className="mt-8 px-4 text-h1 text-ink">Songs</h2>
      {status === "loading" && <TrackListSkeleton />}
      {status === "error" && <LoadError what={what} className="mx-4 mt-3" />}
      {status === "ready" && (
        <ul className="mt-2 flex list-none flex-col gap-0.5 px-2 pb-8">
          {songs.map((s, i) => (
            <TrackRow key={s.slug} song={s} index={i + 1} performers={performers} />
          ))}
        </ul>
      )}
    </section>
  );
}

export default SongListSection;
