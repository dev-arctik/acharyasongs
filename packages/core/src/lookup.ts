// packages/core/src/lookup.ts
// Joins between the id lists the app stores or ships (saved songs, follows, who sings what) and the full rows they stand for.
// Both apps use these for search, the library and the people pages, so a missing row is dropped the same way everywhere.

import { sortPerformers } from "./grouping.js";
import type { ListenerState } from "./persisted.js";
import type { Composer, Performer, SongSummary } from "./types.js";

export function indexById<T extends { id: string }>(items: readonly T[]): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]));
}

export function indexBySlug<T extends { slug: string }>(items: readonly T[]): Map<string, T> {
  return new Map(items.map((item) => [item.slug, item]));
}

/** The rows for a list of keys, in the list's own order. A key with no row is dropped rather than rendered half-empty: songs do leave the corpus. */
export function pickRows<T>(keys: readonly string[], rows: ReadonlyMap<string, T>): T[] {
  return keys.map((key) => rows.get(key)).filter((row): row is T => row !== undefined);
}

type Chosen = Pick<ListenerState, "likedSongSlugs" | "followedPerformerIds" | "followedComposerIds">;

/** Empty is a fact about the listener, not about what loaded: a failed download must not tell someone with saved songs that they have none. */
export function hasEmptyLibrary(chosen: Chosen): boolean {
  return chosen.likedSongSlugs.length === 0 && chosen.followedPerformerIds.length === 0 && chosen.followedComposerIds.length === 0;
}

export interface LibraryRows {
  saved: SongSummary[];
  performers: Performer[];
  composers: Composer[];
}

/** Everything the listener has chosen. Saved songs keep the order they were saved in; people keep the order of their own index pages. */
export function libraryRows(
  chosen: Chosen,
  songs: ReadonlyMap<string, SongSummary>,
  performers: readonly Performer[],
  composers: readonly Composer[],
): LibraryRows {
  return {
    saved: pickRows(chosen.likedSongSlugs, songs),
    performers: sortPerformers(performers).filter((p) => chosen.followedPerformerIds.includes(p.id)),
    composers: composers.filter((c) => chosen.followedComposerIds.includes(c.id)),
  };
}
