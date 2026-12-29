// packages/client/src/browse/useHome.ts
// The home page's data, gathered for core homePage. Shelves about people appear as their lists arrive; only the songs are worth waiting for.

import { useMemo, useState } from "react";

import { homePage, type HomePage } from "@acharyasongs/core";

import { loadCollections, loadComposers, loadIndex, loadPerformers, loadSongsByPerformer } from "../data/corpus";
import { useAsync, type Async } from "../data/useAsync";
import { useListener } from "../listener/ListenerProvider";

export interface Home extends HomePage {
  status: Async<unknown>["status"];
  retry: () => void;
}

const list = <T,>(source: Async<T[]>): T[] => (source.status === "ready" ? source.data : []);

/** `now` decides the greeting and the day's selection. */
export function useHome(now: Date): Home {
  const [attempt, setAttempt] = useState(0);
  const songs = useAsync(loadIndex, [attempt], (v) => v.length === 0);
  const performers = useAsync(loadPerformers, [attempt]);
  const composers = useAsync(loadComposers, [attempt]);
  // If it fails, the page is the same for everyone rather than missing.
  const byPerformer = useAsync(loadSongsByPerformer, [attempt]);
  const collections = useAsync(loadCollections, [attempt]);
  const { prefs, state } = useListener();

  const page = useMemo(
    () => homePage({ songs: list(songs), collections: list(collections), performers: list(performers), composers: list(composers), songSlugsByPerformer: byPerformer.status === "ready" ? byPerformer.data : {}, prefs, state, now }),
    [songs, collections, performers, composers, byPerformer, prefs, state, now],
  );
  return { ...page, status: songs.status, retry: () => setAttempt((n) => n + 1) };
}
