// packages/client/src/browse/useHome.ts
// The home page's data, gathered for core homePage. Shelves about people and books appear as their lists arrive; only the songs are worth waiting for.

import { useMemo, useState } from "react";

import { homePage, type HomePage } from "@acharyasongs/core";

import { loadBooks, loadComposers, loadIndex, loadPerformers } from "../data/corpus";
import { useAsync, type Async } from "../data/useAsync";
import { useListener } from "../listener/ListenerProvider";

export interface Home extends HomePage {
  status: Async<unknown>["status"];
  retry: () => void;
}

const list = <T,>(source: Async<T[]>): T[] => (source.status === "ready" ? source.data : []);

/** `bySinger` comes from useShuffle, which every home page has anyway. `now` decides the greeting and what suits the hour. */
export function useHome(bySinger: Readonly<Record<string, readonly string[]>>, now: Date): Home {
  const [attempt, setAttempt] = useState(0);
  const songs = useAsync(loadIndex, [attempt], (v) => v.length === 0);
  const performers = useAsync(loadPerformers, [attempt]);
  const composers = useAsync(loadComposers, [attempt]);
  const books = useAsync(loadBooks, [attempt]);
  const { prefs, state } = useListener();

  const page = useMemo(
    () => homePage({ songs: list(songs), performers: list(performers), composers: list(composers), books: list(books), songSlugsByPerformer: bySinger, prefs, state, now }),
    [songs, performers, composers, books, bySinger, prefs, state, now],
  );
  return { ...page, status: songs.status, retry: () => setAttempt((n) => n + 1) };
}
