// packages/client/src/browse/useLibrary.ts
// What this listener has saved and who they follow, joined to the rows that show it.

import { useMemo, useState } from "react";

import { hasEmptyLibrary, libraryRows, recentPlaylists, type LibraryRows, type Performer, type Playlist } from "@acharyasongs/core";

import { loadComposers } from "../data/corpus";
import { useAsync } from "../data/useAsync";
import { useListener } from "../listener/ListenerProvider";
import { usePerformers } from "./usePerformers";
import { useSongMap } from "./useSongMap";

export interface Library extends LibraryRows {
  /** While loading or failed, whatever did load is still in the lists. */
  status: "empty" | "loading" | "error" | "ready";
  /** The listener's own, latest change first. Always complete: they live on the device. */
  playlists: Playlist[];
  performerMap: ReadonlyMap<string, Performer>;
  retry: () => void;
}

export function useLibrary(): Library {
  const [attempt, setAttempt] = useState(0);
  const { state } = useListener();
  const { index, songMap } = useSongMap(attempt);
  const { performers, performerMap } = usePerformers(attempt);
  const composers = useAsync(loadComposers, [attempt]);

  const rows = useMemo(
    () => libraryRows(state, songMap, performers.status === "ready" ? performers.data : [], composers.status === "ready" ? composers.data : []),
    [state, songMap, performers, composers],
  );
  const sources = [index.status, performers.status, composers.status];
  const status = hasEmptyLibrary(state) ? "empty" : sources.includes("error") ? "error" : sources.includes("loading") ? "loading" : "ready";

  return { ...rows, status, playlists: recentPlaylists(state.playlists), performerMap, retry: () => setAttempt((n) => n + 1) };
}
