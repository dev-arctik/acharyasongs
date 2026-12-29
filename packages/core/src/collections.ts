// packages/core/src/collections.ts
// The ready-made lists (temple songs, prayers, ashtakams) as rows to show, and the rules for what may be played without being asked for.

import type { Collection, SongSummary } from "./types.js";

export interface CollectionSection {
  title: string;
  songs: SongSummary[];
}

/** The list joined to its songs, each under the name devotees use for it. A song that has left the corpus is dropped. */
export function collectionSections(collection: Collection, bySlug: ReadonlyMap<string, SongSummary>): CollectionSection[] {
  return collection.sections
    .map(({ title, songs }) => ({
      title,
      songs: songs.flatMap(({ slug, label }) => {
        const song = bySlug.get(slug);
        return song ? [label ? { ...song, title: label } : song] : [];
      }),
    }))
    .filter((section) => section.songs.length > 0);
}

export const collectionSongs = (collection: Collection, bySlug: ReadonlyMap<string, SongSummary>): SongSummary[] =>
  collectionSections(collection, bySlug).flatMap((section) => section.songs);

/**
 * Whether the app may choose this one itself, for a shuffle or a suggestion. A chapter of the Gita in the middle of bhajans is not what anyone asked shuffle for, and a borrowed recording would make the same song come round twice.
 */
export const isMixable = (song: SongSummary): boolean => song.hasAudio && song.kind === "song" && song.recordedAs === null;

/** Whose it is, in one phrase, for the line under a title. */
export const songCredit = (song: SongSummary): string | null => song.composerName ?? song.reference ?? song.bookName;
