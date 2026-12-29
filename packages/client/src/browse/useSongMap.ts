// packages/client/src/browse/useSongMap.ts
// Every song's summary row by slug, for joining the slug lists the app stores or ships back to something it can show.

import { useMemo } from "react";

import { indexBySlug, type SongSummary } from "@acharyasongs/core";

import { loadIndex } from "../data/corpus";
import { useAsync, type Async } from "../data/useAsync";

export interface SongMap {
  index: Async<SongSummary[]>;
  songMap: ReadonlyMap<string, SongSummary>;
}

/** Change `attempt` to try again after a failure. */
export function useSongMap(attempt = 0): SongMap {
  const index = useAsync(loadIndex, [attempt]);
  const songMap = useMemo(() => indexBySlug(index.status === "ready" ? index.data : []), [index]);
  return { index, songMap };
}
