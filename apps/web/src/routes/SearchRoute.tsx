// apps/web/src/routes/SearchRoute.tsx
// Search. The query lives in the URL so results are shareable and the back button works.
// The index is fetched on the first search, not at startup — browsing never needs it.

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { collectionTile, singerTile } from "@acharyasongs/core";
import { loadCollections, useAsync, useSongSearch } from "@acharyasongs/client";

import Button from "../components/actions/Button";
import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import SearchField from "../components/input/SearchField";
import Grid from "../components/containment/Grid";
import Tile from "../components/containment/Tile";
import LyricsResults from "../features/search/LyricsResults";
import TrackRow from "../features/song/TrackRow";

function SearchRoute() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  // The wider tier is URL state too, so a "searched inside lyrics" page can be shared and survives back.
  const inLyrics = params.get("in") === "lyrics";
  const [draft, setDraft] = useState(q);

  const { status, asked, songs: results, groups, singers: singerHits, shown, songMap, performerMap } = useSongSearch(q);

  const lists = useAsync(loadCollections, []);
  const sections = [
    { title: "Songs", rows: groups.songs },
    { title: "Prayers and slokas", rows: groups.prayers },
    { title: "Lyrics to read", rows: groups.lyricsOnly },
  ].filter((s) => s.rows.length > 0);

  // The URL is the source of truth: when ?q= changes from outside (a link, back/forward), the field follows it.
  useEffect(() => {
    setDraft(q);
  }, [q]);

  // Lightly debounced: the index is in memory, so over-debouncing only feels laggy.
  // Keyed on the draft alone. setParams changes identity on every URL change, and re-running on it wrote the stale draft back over an outside change of ?q= (B24).
  useEffect(() => {
    if (draft === q) return;
    const t = setTimeout(() => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (draft) next.set("q", draft);
          else next.delete("q");
          return next;
        },
        { replace: true },
      );
    }, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const searchInsideLyrics = () =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("in", "lyrics");
      return next;
    });

  const lyricsButton = (
    <Button size="sm" onClick={searchInsideLyrics}>
      Search inside lyrics
    </Button>
  );

  return (
    <div className="pt-8">
      <div className="px-4">
        <h1 className="text-hero text-ink">Search</h1>
        <SearchField
          label="Search songs, acaryas and books"
          hideLabel
          placeholder="Try krsna, nitai, or Bhaktivinoda"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="mt-4 max-w-xl"
        />
      </div>

      {status === "error" && (
        <Banner tone="danger" className="mx-4 mt-6">
          Could not load the search index. Reload to try again.
        </Banner>
      )}

      {status === "loading" && (
        <div className="mt-6 flex flex-col gap-2 px-4">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} width={`${85 - i * 8}%`} />)}
        </div>
      )}

      {status === "ready" && !asked && (
        <>
          <p className="mt-6 px-4 text-body text-muted">
            Search 1,392 songs, 155 prayers and slokas, 75 singers and 54 acaryas. Diacritics are optional — “krsna” finds “kṛṣṇa”.
          </p>
          {/* The lists are an extra way in, so a failure to load them is not worth an error over a working search. */}
          {lists.status === "ready" && (
            <section className="mt-8 pb-8">
              <h2 className="px-4 text-h1 text-ink">Browse</h2>
              <div className="mt-3">
                <Grid>{lists.data.map((list) => <Tile key={list.id} {...collectionTile(list)} />)}</Grid>
              </div>
            </section>
          )}
        </>
      )}

      {/* No-results names what was searched and offers the wider tier (references/search.md, Query UX). */}
      {status === "ready" && asked && results.length === 0 && singerHits.length === 0 && !inLyrics && (
        <Banner className="mx-4 mt-6" action={lyricsButton}>
          Nothing titled “{q}”.
        </Banner>
      )}

      {singerHits.length > 0 && (
        <section className="mt-8">
          <h2 className="px-4 text-h1 text-ink">Singers</h2>
          <div className="mt-3">
            <Grid>
              {singerHits.map((p) => (
                <Tile key={p.id} {...singerTile(p)} />
              ))}
            </Grid>
          </div>
        </section>
      )}

      {results.length > 0 && (
        <div className="pb-8">
          {sections.map(({ title, rows }) => (
            <section key={title} className="mt-8">
              <h2 className="px-4 text-h1 text-ink">{title}</h2>
              <ul className="mt-2 flex list-none flex-col gap-0.5 px-2">
                {rows.map((song) => <TrackRow key={song.slug} song={song} performers={performerMap} />)}
              </ul>
            </section>
          ))}
          {!inLyrics && <div className="mt-4 px-4">{lyricsButton}</div>}
        </div>
      )}

      {status === "ready" && asked && inLyrics && (
        <LyricsResults query={q} bySlug={songMap} shown={shown} performers={performerMap} />
      )}
    </div>
  );
}

export default SearchRoute;
