// apps/mobile/app/(tabs)/(home,songs,search,library)/books/[id].tsx
// One songbook, chapter by chapter, in the source's order and with its own song numbers.

import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";

import { loadBooks, useAsync, usePerformers, useSongMap } from "@acharyasongs/client";
import { countOf, pickRows } from "@acharyasongs/core";

import CoverArt from "../../../../src/components/CoverArt";
import Notice from "../../../../src/components/Notice";
import PageHeader, { HEADER_PICTURE_SIZE } from "../../../../src/components/PageHeader";
import PageLoading from "../../../../src/components/PageLoading";
import PlayCollectionButton from "../../../../src/features/player/PlayCollectionButton";
import SectionedRows, { songRows } from "../../../../src/features/song/SectionedRows";

function BookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [attempt, setAttempt] = useState(0);
  const books = useAsync(loadBooks, [attempt]);
  const { index, songMap } = useSongMap(attempt);
  const { performerMap } = usePerformers();

  const book = books.status === "ready" ? books.data.find((b) => b.id === id) : undefined;
  const chapters = useMemo(() => (book?.chapters ?? []).map((c) => ({ title: c.name, songs: pickRows(c.songSlugs, songMap) })), [book, songMap]);

  if (books.status === "loading" || index.status === "loading") return <PageLoading />;
  if (books.status === "error" || index.status === "error") return <Notice tone="danger" message="Could not load this songbook. Check your connection and try again." onRetry={() => setAttempt((n) => n + 1)} />;
  if (!book) return <Notice message="That songbook is not in the collection." />;

  const header = (
    <PageHeader
      picture={<CoverArt slug={book.id} size={HEADER_PICTURE_SIZE} />}
      kind="Songbook"
      title={book.name}
      serif
      facts={`${countOf(book.songCount, "song")} · ${countOf(book.chapters.length, "chapter")}`}
      actions={<PlayCollectionButton songs={chapters.flatMap((c) => c.songs)} source={{ kind: "book", label: book.name }} performers={performerMap} order="as-is" />}
    />
  );
  return <SectionedRows header={header} sections={chapters.map(({ title, songs }) => ({ title, data: songRows(songs, { numbered: true }) }))} />;
}

export default BookScreen;
