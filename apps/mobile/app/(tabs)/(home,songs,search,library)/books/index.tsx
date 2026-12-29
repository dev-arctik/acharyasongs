// apps/mobile/app/(tabs)/(home,songs,search,library)/books/index.tsx
// The collected songbooks, in the order the source presents them.

import { useMemo, useState } from "react";

import { loadBooks, useAsync } from "@acharyasongs/client";
import { booksWithSongs, bookTile } from "@acharyasongs/core";

import TileGrid from "../../../../src/components/TileGrid";

function BooksScreen() {
  const [attempt, setAttempt] = useState(0);
  const books = useAsync(loadBooks, [attempt], (v) => v.length === 0);
  const tiles = useMemo(() => (books.status === "ready" ? booksWithSongs(books.data).map(bookTile) : []), [books]);
  return <TileGrid status={books.status} tiles={tiles} intro="The collected volumes of the acaryas. These are text only: the recordings live with the standalone songs." what="the songbooks" onRetry={() => setAttempt((n) => n + 1)} />;
}

export default BooksScreen;
