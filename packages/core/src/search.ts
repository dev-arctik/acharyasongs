// packages/core/src/search.ts
// Builds and queries the MiniSearch indexes. Built at extract time and shipped as JSON —
// never rebuilt in the browser, which would repeat the same work on every visit.
// fold() is applied to indexed terms and query terms alike; folding one side silently
// misses almost everything, and the failure looks like "search is bad" rather than a bug.

import MiniSearch, { type AsPlainObject, type Options as MiniSearchOptions, type SearchResult } from "minisearch";

import { fold } from "./diacritics.js";
import type { SongSummary } from "./types.js";

/** A song's searchable text, used only by the lazily-loaded full-text tier. */
export interface SongText {
  id: string;
  slug: string;
  title: string;
  verses: string;
  translation: string;
}

/** A summary as it is indexed: with the other names people know it by, "Mangal Arati" for Samsara Davanala. */
export interface SearchableSong extends SongSummary {
  aliases?: string;
}

/**
 * Title outranks composer outranks incipit. A reader typing "nitai" wants the song called
 * Doyal Nitai Caitanya first, not a song that merely mentions Nitai in its twelfth verse.
 */
const METADATA_OPTIONS: MiniSearchOptions<SearchableSong> = {
  fields: ["title", "aliases", "composerName", "bookName", "reference", "incipit"],
  // Only the slug is stored. Everything a result row renders already lives in index.json,
  // and duplicating it here doubled the eagerly-loaded payload for no benefit.
  storeFields: ["slug"],
  processTerm: (term) => {
    const folded = fold(term);
    return folded.length > 0 ? folded : null;
  },
  searchOptions: {
    boost: { title: 8, aliases: 8, composerName: 3, bookName: 2, reference: 2, incipit: 1 },
    prefix: true,
    // Transliterated Sanskrit is full of near-identical words; aggressive fuzz turns
    // results into noise, so this stays low enough to forgive a typo and no more.
    fuzzy: 0.2,
  },
};

const FULLTEXT_OPTIONS: MiniSearchOptions<SongText> = {
  fields: ["title", "verses", "translation"],
  storeFields: ["slug"],
  processTerm: (term) => {
    const folded = fold(term);
    return folded.length > 0 ? folded : null;
  },
  searchOptions: {
    boost: { title: 6, verses: 2, translation: 1 },
    prefix: true,
    fuzzy: 0.1,
    // Every word must match. With the default OR, "dog of kali" matched any song containing "of", and a lyrics search is someone looking for a remembered phrase.
    combineWith: "AND",
  },
};

export function buildMetadataIndex(songs: readonly SearchableSong[]): MiniSearch<SearchableSong> {
  const index = new MiniSearch<SearchableSong>(METADATA_OPTIONS);
  index.addAll(songs as SearchableSong[]);
  return index;
}

export function buildFullTextIndex(texts: readonly SongText[]): MiniSearch<SongText> {
  const index = new MiniSearch<SongText>(FULLTEXT_OPTIONS);
  index.addAll(texts as SongText[]);
  return index;
}

/** A shipped index as it arrives: already-parsed JSON. */
export type SerializedIndex = AsPlainObject;
export type SongIndex = MiniSearch<SearchableSong>;
export type LyricsIndex = MiniSearch<SongText>;

/** Rehydrates a shipped index. Never re-add documents — that defeats the point of prebuilding. */
export function loadMetadataIndex(json: SerializedIndex): SongIndex {
  return MiniSearch.loadJS<SearchableSong>(json, METADATA_OPTIONS);
}

export function loadFullTextIndex(json: SerializedIndex): LyricsIndex {
  return MiniSearch.loadJS<SongText>(json, FULLTEXT_OPTIONS);
}

export interface SongHit {
  slug: string;
  score: number;
}

/** Ties break on slug so results do not reshuffle between keystrokes. */
export function searchSongs(index: MiniSearch<SearchableSong>, query: string, limit = 50): SongHit[] {
  const q = query.trim();
  if (!q) return [];
  return (index.search(q) as (SearchResult & { slug?: string })[])
    .map((r) => ({ slug: String(r.slug ?? r.id), score: r.score }))
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug))
    .slice(0, limit);
}

/**
 * Search, joined against the song index the app already has in memory. Keeping the joined
 * data out of the serialized index is what keeps the eager payload small.
 */
export function searchSongSummaries(
  index: MiniSearch<SearchableSong>,
  query: string,
  bySlug: ReadonlyMap<string, SongSummary>,
  limit = 50,
): (SongSummary & { score: number })[] {
  return joinHits(searchSongs(index, query, limit), bySlug);
}

/** Hits joined to the summary rows the app already holds; a hit with no row is dropped rather than rendered half-empty. */
function joinHits(hits: readonly SongHit[], bySlug: ReadonlyMap<string, SongSummary>): (SongSummary & { score: number })[] {
  const out: (SongSummary & { score: number })[] = [];
  for (const hit of hits) {
    const summary = bySlug.get(hit.slug);
    if (summary) out.push({ ...summary, score: hit.score });
  }
  return out;
}

export interface SearchGroups<T extends SongSummary> {
  /** Songs that play when tapped. */
  songs: T[];
  /** Prayers and slokas, the ones with a recording first. */
  prayers: T[];
  /** Songs nobody has recorded. */
  lyricsOnly: T[];
}

/**
 * Results in the order a listener wants them. Two thirds of the songs have no recording, and mixed in by score they stood above the ones that play, so a tap on the first result did nothing.
 * A songbook's copy of a song is left out when the song itself was found.
 */
export function groupResults<T extends SongSummary>(hits: readonly T[]): SearchGroups<T> {
  const found = new Set(hits.map((s) => s.slug));
  const fresh = hits.filter((s) => s.recordedAs === null || !found.has(s.recordedAs));
  const prayers = fresh.filter((s) => s.kind !== "song");
  return {
    songs: fresh.filter((s) => s.kind === "song" && s.hasAudio),
    prayers: [...prayers.filter((s) => s.hasAudio), ...prayers.filter((s) => !s.hasAudio)],
    lyricsOnly: fresh.filter((s) => s.kind === "song" && !s.hasAudio),
  };
}

/** Full-text hits, for the lazily-loaded "search inside lyrics" tier. */
export function searchFullText(index: MiniSearch<SongText>, query: string, limit = 50): SongHit[] {
  const q = query.trim();
  if (!q) return [];
  return (index.search(q) as (SearchResult & { slug?: string })[])
    .map((r) => ({ slug: String(r.slug ?? r.id), score: r.score }))
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug))
    .slice(0, limit);
}

/**
 * The "search inside lyrics" tier, joined like the metadata tier. `exclude` drops songs the title tier already showed, so the second list only adds what the first could not find.
 */
export function searchFullTextSummaries(
  index: MiniSearch<SongText>,
  query: string,
  bySlug: ReadonlyMap<string, SongSummary>,
  exclude: ReadonlySet<string> = new Set(),
  limit = 50,
): (SongSummary & { score: number })[] {
  const hits = searchFullText(index, query, limit + exclude.size).filter((h) => !exclude.has(h.slug));
  return joinHits(hits, bySlug).slice(0, limit);
}

/**
 * Whole-token matches for highlighting. Offsets computed on the folded string do not point
 * at the same place in the original — NFD splits a letter from its combining mark — so
 * slicing the original by folded offsets renders a broken glyph. Tokens are the safe unit.
 */
export function matchingTokens(text: string, query: string): Set<string> {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return new Set();
  const out = new Set<string>();
  for (const token of text.split(/(\s+)/)) {
    const folded = fold(token).replace(/[^a-z0-9]/g, "");
    if (folded && terms.some((t) => folded.startsWith(t))) out.add(token);
  }
  return out;
}
