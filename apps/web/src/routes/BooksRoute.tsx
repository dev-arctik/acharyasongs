// apps/web/src/routes/BooksRoute.tsx
// The collected songbooks, as a grid, in the order the source presents them.

import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import Grid from "../components/containment/Grid";
import Tile from "../components/containment/Tile";
import { booksWithSongs, bookTile, countOf } from "@acharyasongs/core";
import { loadBooks, useAsync } from "@acharyasongs/client";

function BooksRoute() {
  const books = useAsync(loadBooks, [], (v) => v.length === 0);

  return (
    <div className="pt-8">
      <div className="px-4">
        <h1 className="text-hero text-ink">Songbooks</h1>
        <p className="mt-1 text-body text-muted">
          The collected volumes of the acaryas. These are text only — the recordings live with the
          standalone songs.
        </p>
      </div>

      {books.status === "loading" && (
        <div className="mt-6">
          <Grid>
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="flex flex-col gap-3 rounded-lg bg-surface p-3">
                <Skeleton variant="block" />
                <Skeleton width="70%" />
              </div>
            ))}
          </Grid>
        </div>
      )}

      {books.status === "error" && (
        <Banner tone="danger" className="mx-4 mt-6">Could not load the songbooks.</Banner>
      )}

      {books.status === "ready" && (
        <div className="mt-6">
          <Grid>
            {booksWithSongs(books.data).map((book) => (
              <Tile key={book.id} {...bookTile(book)} subtitle={`${countOf(book.songCount, "song")} · ${countOf(book.chapters.length, "chapter")}`} />
            ))}
          </Grid>
        </div>
      )}
    </div>
  );
}

export default BooksRoute;
