// packages/core/src/grouping.ts
// Browse-oriented derivations over the song index: by book, composer, performer and initial.
// Pure and index-only — these never touch a song's verse text.

import { fold } from "./diacritics.js";
import type { Book, Composer, Performer, SongSummary } from "./types.js";

export interface Group<T> {
  key: string;
  label: string;
  items: T[];
}

/** Songs grouped by their songbook, books in their source order, standalone songs last. */
export function groupByBook(songs: readonly SongSummary[], books: readonly Book[]): Group<SongSummary>[] {
  const order = new Map(books.map((b, i) => [b.name, i]));
  const groups = new Map<string, Group<SongSummary>>();

  for (const song of songs) {
    const label = song.bookName ?? "Standalone songs";
    let g = groups.get(label);
    if (!g) groups.set(label, (g = { key: label, label, items: [] }));
    g.items.push(song);
  }

  return [...groups.values()].sort((a, b) => {
    const ai = order.get(a.label) ?? Number.MAX_SAFE_INTEGER;
    const bi = order.get(b.label) ?? Number.MAX_SAFE_INTEGER;
    return ai - bi || a.label.localeCompare(b.label);
  });
}

/** Composers with at least one song, most prolific first. */
export function sortComposers(composers: readonly Composer[]): Composer[] {
  return [...composers].sort((a, b) => b.songCount - a.songCount || a.name.localeCompare(b.name));
}

/**
 * Performers most-recorded first, with collective credits such as "Vaishnavas" pushed below
 * the individuals — they are real, but they are not someone you follow.
 */
export function sortPerformers(performers: readonly Performer[]): Performer[] {
  return [...performers].sort((a, b) => {
    if (a.isGroup !== b.isGroup) return a.isGroup ? 1 : -1;
    return b.recordingCount - a.recordingCount || a.name.localeCompare(b.name);
  });
}

/**
 * Singers whose name contains the query, folded on both sides so "kṛṣṇa" and "krsna" find the same people, in the same order as the singers index.
 * A plain lowercase match missed every name for a diacritic query (B21).
 */
export function searchPerformers(performers: readonly Performer[], query: string, limit = 6): Performer[] {
  const needle = fold(query.trim());
  if (!needle) return [];
  return sortPerformers(performers).filter((p) => fold(p.name).includes(needle)).slice(0, limit);
}

/** A-Z buckets for an alphabetical browse, folded so "Śrī" files under S. */
export function groupByInitial(songs: readonly SongSummary[]): Group<SongSummary>[] {
  const groups = new Map<string, Group<SongSummary>>();
  for (const song of songs) {
    const first = fold(stripLeadingNumber(song.title)).charAt(0);
    const key = /[a-z]/.test(first) ? first.toUpperCase() : "#";
    let g = groups.get(key);
    if (!g) groups.set(key, (g = { key, label: key, items: [] }));
    g.items.push(song);
  }
  // Sorted by the same text it is filed under; with the number left in, "2. Āra" came before "Abhiṣeke".
  const sortKey = new Map(songs.map((song) => [song, fold(stripLeadingNumber(song.title))]));
  for (const g of groups.values()) g.items.sort((a, b) => sortKey.get(a)!.localeCompare(sortKey.get(b)!));
  return [...groups.values()].sort((a, b) => (a.key === "#" ? 1 : b.key === "#" ? -1 : a.key.localeCompare(b.key)));
}

/** Songbook titles arrive as "14. Gauragga Bihara" — the number is a position, not part of the name. */
export function stripLeadingNumber(title: string): string {
  return title.replace(/^\s*\d+[.)]\s*/, "");
}

export function songsWithAudio(songs: readonly SongSummary[]): SongSummary[] {
  return songs.filter((s) => s.hasAudio);
}
