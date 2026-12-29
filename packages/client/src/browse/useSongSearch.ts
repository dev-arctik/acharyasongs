// packages/client/src/browse/useSongSearch.ts
// Search as both apps offer it: titles, acaryas and books first, singers as their own group, and the text of the songs only when asked, because that index is large.

import { useMemo, useState } from "react";

import { searchFullTextSummaries, searchPerformers, searchSongSummaries, type Performer, type SongSummary } from "@acharyasongs/core";

import { loadLyricsSearch, loadSongSearch } from "../data/corpus";
import { useAsync } from "../data/useAsync";
import { usePerformers } from "./usePerformers";
import { useSongMap } from "./useSongMap";

const LIMIT = 60;

export interface SongSearch {
  status: "loading" | "error" | "ready";
  /** False while the box is empty, which is a prompt to type and not "nothing found". */
  asked: boolean;
  songs: SongSummary[];
  singers: Performer[];
  /** The slugs in `songs`, so a lyrics search can leave them out. */
  shown: ReadonlySet<string>;
  songMap: ReadonlyMap<string, SongSummary>;
  performerMap: ReadonlyMap<string, Performer>;
  retry: () => void;
}

export function useSongSearch(query: string): SongSearch {
  const [attempt, setAttempt] = useState(0);
  const { index, songMap } = useSongMap(attempt);
  const { performers, performerMap } = usePerformers(attempt);
  const engine = useAsync(loadSongSearch, [attempt]);

  const songs = useMemo(() => (engine.status === "ready" ? searchSongSummaries(engine.data, query, songMap, LIMIT) : []), [engine, query, songMap]);
  const shown = useMemo(() => new Set(songs.map((s) => s.slug)), [songs]);
  // Someone looking for a singer wants the singer, not a place among the songs.
  const singers = useMemo(() => (performers.status === "ready" ? searchPerformers(performers.data, query) : []), [performers, query]);

  const sources = [index.status, engine.status];
  return {
    status: sources.includes("error") ? "error" : sources.includes("loading") ? "loading" : "ready",
    asked: query.trim() !== "",
    songs,
    singers,
    shown,
    songMap,
    performerMap,
    retry: () => setAttempt((n) => n + 1),
  };
}

export interface LyricsMatches {
  status: "loading" | "error" | "ready";
  songs: SongSummary[];
  retry: () => void;
}

/** Songs whose verses or translation match. Mount it only once the reader asks: that is what starts the download. */
export function useLyricsMatches(query: string, songMap: ReadonlyMap<string, SongSummary>, exclude: ReadonlySet<string>): LyricsMatches {
  const [attempt, setAttempt] = useState(0);
  const engine = useAsync(loadLyricsSearch, [attempt]);
  const songs = useMemo(
    () => (engine.status === "ready" ? searchFullTextSummaries(engine.data, query, songMap, exclude, LIMIT) : []),
    [engine, query, songMap, exclude],
  );
  return { status: engine.status === "empty" ? "ready" : engine.status, songs, retry: () => setAttempt((n) => n + 1) };
}
