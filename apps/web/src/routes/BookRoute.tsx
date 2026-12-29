// apps/web/src/routes/BookRoute.tsx
// One songbook, chapter by chapter, in source order.

import { useMemo } from "react";

import { pickRows } from "@acharyasongs/core";
import { loadBooks, useAsync, usePerformers, useSongMap } from "@acharyasongs/client";
import { useParams } from "react-router";

import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import PageHero from "../features/shared/PageHero";
import PlayCollectionButton from "../features/player/PlayCollectionButton";
import LoadError from "../features/shared/LoadError";
import TrackRow from "../features/song/TrackRow";

function BookRoute() {
  const { bookId = "" } = useParams();
  const books = useAsync(loadBooks, []);
  const { index, songMap } = useSongMap();
  const { performerMap } = usePerformers();

  const book = books.status === "ready" ? books.data.find((b) => b.id === bookId) : undefined;

  const bookSongs = useMemo(() => pickRows((book?.chapters ?? []).flatMap((c) => c.songSlugs), songMap), [book, songMap]);

  const loading = books.status === "loading" || index.status === "loading";

  if (loading) return <div className="px-4 pt-8"><Skeleton variant="title" width="50%" /></div>;
  // A failed load is not a missing book: saying "not in the collection" would be false.
  if (books.status === "error" || index.status === "error") return <div className="px-4 pt-8"><LoadError what="this songbook" /></div>;
  if (!book) return <div className="px-4 pt-8"><Banner>That songbook is not in the collection.</Banner></div>;

  return (
    <div>
      <PageHero
        id={book.id}
        kind="Songbook"
        title={book.name}
        serifTitle
        meta={`${book.songCount} songs · ${book.chapters.length} chapters`}
        actions={
          <PlayCollectionButton
            songs={bookSongs}
            source={{ kind: "book", label: book.name }}
            performers={performerMap}
            order="as-is"
          />
        }
      />

      <div className="pb-8">
        {book.chapters.map((chapter) => (
          <section key={chapter.index} className="mt-6">
            <h2 className="px-4 text-h2 text-ink">{chapter.name}</h2>
            <ul className="mt-2 flex list-none flex-col gap-0.5 px-2">
              {/* No row index here: the title already carries the songbook's own number ("1. Udilo…"), and a computed one beside it said every number twice and could disagree with the source. */}
              {chapter.songSlugs.map((slug) => {
                const song = songMap.get(slug);
                return song ? <TrackRow key={slug} song={song} performers={performerMap} /> : null;
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export default BookRoute;
