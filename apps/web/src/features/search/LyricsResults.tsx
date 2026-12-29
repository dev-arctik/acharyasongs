// apps/web/src/features/search/LyricsResults.tsx
// The "search inside lyrics" tier. Its 720 kB index loads only when the reader asks for it, never with the page.
// Shows only songs the title search did not already list, so it reads as "more", not as a second copy.

import type { Performer, SongSummary } from "@acharyasongs/core";
import { useLyricsMatches } from "@acharyasongs/client";

import Banner from "../../components/communication/Banner";
import Skeleton from "../../components/communication/Skeleton";
import LoadError from "../shared/LoadError";
import TrackRow from "../song/TrackRow";

interface Props {
  query: string;
  bySlug: ReadonlyMap<string, SongSummary>;
  /** Slugs the title search already showed. */
  shown: ReadonlySet<string>;
  performers: ReadonlyMap<string, Performer>;
}

function LyricsResults({ query, bySlug, shown, performers }: Props) {
  const { status, songs: hits } = useLyricsMatches(query, bySlug, shown);

  return (
    <section aria-labelledby="lyrics-results-heading" className="mt-8 pb-8">
      <h2 id="lyrics-results-heading" className="px-4 text-h1 text-ink">Inside the lyrics</h2>
      {status === "loading" && (
        <div className="mt-3 flex flex-col gap-2 px-4">
          {[0, 1, 2].map((i) => <Skeleton key={i} width={`${80 - i * 10}%`} />)}
        </div>
      )}
      {status === "error" && <LoadError what="the lyrics search" className="mx-4 mt-3" />}
      {status === "ready" && hits.length === 0 && (
        <Banner className="mx-4 mt-3">No verse or translation matched “{query}” either.</Banner>
      )}
      {hits.length > 0 && (
        <ul className="mt-2 flex list-none flex-col gap-0.5 px-2">
          {hits.map((r, i) => (
            <TrackRow key={r.slug} song={r} index={i + 1} performers={performers} />
          ))}
        </ul>
      )}
    </section>
  );
}

export default LyricsResults;
