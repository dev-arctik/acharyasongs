// packages/client/src/data/covers.ts
// Which songs have a painted cover, and its URL. The list (covers.json, written by the extract) is fetched once per session and shared by every cover on screen.
// Covers are added a batch at a time, so most songs have none yet: asking the list first avoids a 404 per tile, and a song without one keeps its theme artwork.

import { useSyncExternalStore } from "react";

import { corpusUrl, loadCoverSlugs } from "./corpus";

let covered: ReadonlySet<string> = new Set();
let requested = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!requested) {
    requested = true;
    loadCoverSlugs()
      .then((slugs) => {
        covered = new Set(slugs);
        for (const l of listeners) l();
      })
      // No list means no covers: every song keeps its theme artwork, which is what it showed before covers existed.
      .catch(() => {
        requested = false;
      });
  }
  return () => listeners.delete(listener);
}

const snapshot = () => covered;

/** The painted cover for a song, or null while the list loads and for songs that have none. */
export function useSongCover(slug: string | null): string | null {
  const set = useSyncExternalStore(subscribe, snapshot, snapshot);
  return slug && set.has(slug) ? corpusUrl(`covers/${slug}.jpg`) : null;
}
