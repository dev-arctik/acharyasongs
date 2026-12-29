// packages/client/src/browse/usePerformers.ts
// The singers, as loaded and by id. Nearly every screen needs the lookup: ranking a song's voices breaks ties on it, and so does every Play button.

import { useMemo } from "react";

import { indexById, type Performer } from "@acharyasongs/core";

import { loadPerformers } from "../data/corpus";
import { useAsync, type Async } from "../data/useAsync";

export interface Performers {
  performers: Async<Performer[]>;
  /** Empty until they load, and if they fail: ranking still works, only its tie-breaks are lost. */
  performerMap: ReadonlyMap<string, Performer>;
}

/** Change `attempt` to try again after a failure. */
export function usePerformers(attempt = 0): Performers {
  const performers = useAsync(loadPerformers, [attempt]);
  const performerMap = useMemo(() => indexById(performers.status === "ready" ? performers.data : []), [performers]);
  return { performers, performerMap };
}
