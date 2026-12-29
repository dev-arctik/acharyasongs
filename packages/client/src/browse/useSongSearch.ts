// packages/client/src/browse/useSongSearch.ts
// Search as both apps offer it: titles, acaryas and books first, singers as their own group, and the text of the songs only when asked, because that index is large.

import { useMemo, useState } from "react";

import { groupResults, searchFullTextSummaries, searchPerformers, searchSongSummaries, type Performer, type SearchGroups, type SongSummary } from "@acharyasongs/core";

import { loadLyricsSearch, loadSongSearch } from "../data/corpus";
import { useAsync } from "../data/useAsync";
import { usePerformers } from "./usePerformers";
import { useSongMap } from "./useSongMap";

/** Enough that the playable ones are among them before the results are put in order. */
const LIMIT = 150;

const inOrder = <T extends SongSummary>({ songs, prayers, lyricsOnly }: SearchGroups<T>): T[] => [...songs, ...prayers, ...lyricsOnly];

export interface SongSearch {
  status: "loading" | "error" | "ready";
  /** False while the box is empty, which is a prompt to type and not "nothing found". */
  asked: boolean;
  /** Everything found, what plays first. */
  songs: SongSummary[];
  /** The same rows under their headings. */
  groups: SearchGroups<SongSummary>;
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

  const groups = useMemo(() => groupResults(engine.status === "ready" ? searchSongSummaries(engine.data, query, songMap, LIMIT) : []), [engine, query, songMap]);
  const songs = useMemo(() => inOrder(groups), [groups]);
  const shown = useMemo(() => new Set(songs.map((s) => s.slug)), [songs]);
  // Someone looking for a singer wants the singer, not a place among the songs.
  const singers = useMemo(() => (performers.status === "ready" ? searchPerformers(performers.data, query) : []), [performers, query]);

  const sources = [index.status, engine.status];
  return {
    status: sources.includes("error") ? "error" : sources.includes("loading") ? "loading" : "ready",
    asked: query.trim() !== "",
    songs,
    groups,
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
    () => (engine.status === "ready" ? inOrder(groupResults(searchFullTextSummaries(engine.data, query, songMap, exclude, LIMIT))) : []),
    [engine, query, songMap, exclude],
  );
  return { status: engine.status === "empty" ? "ready" : engine.status, songs, retry: () => setAttempt((n) => n + 1) };
}
