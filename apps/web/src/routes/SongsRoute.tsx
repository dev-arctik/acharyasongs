// apps/web/src/routes/SongsRoute.tsx
// Every song in the corpus, A to Z. Singers, acaryas and books all had an index and songs did
// not, so the only way to reach a song you could not name was to search for it.
//
// 1,392 rows is too many to scan, so the letters are both headings and jump targets: the chip
// row is the actual navigation and the sections underneath are where you land.

import { useMemo } from "react";

import { groupByInitial } from "@acharyasongs/core";
import { loadIndex, useAsync, usePerformers } from "@acharyasongs/client";

import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import TrackRow from "../features/song/TrackRow";

function SongsRoute() {
  const index = useAsync(loadIndex, [], (v) => v.length === 0);
  const { performerMap } = usePerformers();

  // Prayers have their own list, by canto.
  const songs = useMemo(() => (index.status === "ready" ? index.data.filter((s) => s.kind === "song") : []), [index]);
  const groups = useMemo(() => groupByInitial(songs), [songs]);

  return (
    <div className="pt-8">
      <div className="px-4">
        <h1 className="text-hero text-ink">Songs</h1>
        <p className="mt-1 text-body text-muted">
          {index.status === "ready"
            ? `All ${songs.length.toLocaleString()} songs, by title.`
            : "All the songs, by title."}
        </p>
      </div>

      {index.status === "loading" && (
        <div className="mt-6 flex flex-col gap-2 px-4">
          {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} width={`${90 - i * 6}%`} />)}
        </div>
      )}

      {index.status === "error" && (
        <Banner tone="danger" className="mx-4 mt-6">Could not load the songs.</Banner>
      )}

      {index.status === "ready" && (
        <>
          {/* Sticky under the top bar: at this length the letters are the navigation. */}
          <div className="sticky top-14 z-20 mt-5 border-b border-border bg-canvas/95 px-4 py-2 backdrop-blur">
            <ul className="flex list-none flex-wrap gap-1">
              {groups.map((g) => (
                <li key={g.key}>
                  <a
                    href={`#letter-${g.key}`}
                    className="flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-caption font-semibold text-muted transition-colors hover:bg-surface-hover hover:text-ink"
                  >
                    {g.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {groups.map((g) => (
            <section key={g.key} className="mt-6 pb-2">
              {/* The offset that clears the two sticky layers is global.css's scroll-margin-block,
                  not a utility here: that rule targets [id] and would override anything set now. */}
              <h2 id={`letter-${g.key}`} className="px-4 text-h1 text-ink">
                {g.label}
                <span className="ml-2 text-caption font-normal text-faint">{g.items.length}</span>
              </h2>
              <ul className="mt-2 flex list-none flex-col gap-0.5 px-2">
                {g.items.map((song, i) => (
                  <TrackRow key={song.slug} song={song} index={i + 1} performers={performerMap} stripTitleNumber />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

export default SongsRoute;
