// packages/client/src/data/corpus.ts
// Every corpus fetch goes through here. Promises are cached OUTSIDE render — a promise created
// during render is a new promise each time, so a Suspense fallback would never clear.
// A rejected promise is evicted so a retry can actually retry.

import {
  loadFullTextIndex, loadMetadataIndex, type Book, type Collection, type Composer, type LyricsIndex, type Performer, type SerializedIndex, type Song,
  type SongIndex, type SongSummary,
} from "@acharyasongs/core";

/** Where the corpus lives: a server's address, or files the app carries with it, which `fetch` cannot read. */
export interface CorpusSource {
  /** The start of every address, for data and pictures alike. */
  base: string;
  /** Reads one JSON file by its path from the corpus root. Rejects with a CorpusError. */
  readJson: (path: string) => Promise<unknown>;
}

/** A corpus behind a web address. */
export const servedCorpus = (baseUrl: string): CorpusSource => ({
  base: baseUrl.replace(/\/+$/, ""),
  readJson: async (path) => {
    const res = await fetch(corpusUrl(path));
    if (!res.ok) throw new CorpusError(path, res.status);
    // A host with an SPA fallback (Vite's dev server included) answers a missing file with 200 and index.html. That is "not there", not "broke", so the reader gets a calm not-found instead of "check your connection".
    if (res.headers.get("content-type")?.includes("text/html")) throw new CorpusError(path, 404);
    return res.json();
  },
});

let source = servedCorpus("/data");

/** The web keeps the default (same origin); the phone sets its own once, before anything loads. */
export function configureCorpus(next: CorpusSource): void {
  source = next;
}

/** The address of anything the extract publishes: a painted cover, a portrait, theme art. `path` starts at the corpus root, e.g. "/singers/name.jpg". */
export const corpusUrl = (path: string): string => `${source.base}/${path.replace(/^\/+/, "")}`;

const cache = new Map<string, Promise<unknown>>();

function load<T>(path: string): Promise<T> {
  const hit = cache.get(path);
  if (hit) return hit as Promise<T>;

  const promise = (source.readJson(path) as Promise<T>).catch((err: unknown) => {
    cache.delete(path);
    throw err;
  });

  cache.set(path, promise);
  return promise;
}

export class CorpusError extends Error {
  constructor(
    readonly path: string,
    readonly status: number,
  ) {
    super(status === 404 ? `Not found: ${path}` : `Could not load ${path} (${status})`);
    this.name = "CorpusError";
  }
  get notFound(): boolean {
    return this.status === 404;
  }
}

/* Eager — needed by every session. */
export const loadIndex = (): Promise<SongSummary[]> => load("index.json");
export const loadBooks = (): Promise<Book[]> => load("books.json");
export const loadCollections = (): Promise<Collection[]> => load("collections.json");
export const loadPerformers = (): Promise<Performer[]> => load("performers.json");
export const loadComposers = (): Promise<Composer[]> => load("composers.json");

/* Lazy — a session that only reads one song never pays for these. */
export const loadSong = (slug: string): Promise<Song> => load(`songs/${slug}.json`);

/** Reverse indexes: performer or composer id -> song slugs. Small, fetched when a page needs one. */
export const loadSongsByPerformer = (): Promise<Record<string, string[]>> => load("by-performer.json");
export const loadSongsByComposer = (): Promise<Record<string, string[]>> => load("by-composer.json");

/* The search indexes, ready to query. Built once and kept, because rebuilding one each time a search screen opens is slow on a phone. */
let songSearch: Promise<SongIndex> | null = null;
let lyricsSearch: Promise<LyricsIndex> | null = null;
export const loadSongSearch = (): Promise<SongIndex> =>
  (songSearch ??= load<SerializedIndex>("search.json").then(loadMetadataIndex).catch((err: unknown) => {
    songSearch = null;
    throw err;
  }));
export const loadLyricsSearch = (): Promise<LyricsIndex> =>
  (lyricsSearch ??= load<SerializedIndex>("search-fulltext.json").then(loadFullTextIndex).catch((err: unknown) => {
    lyricsSearch = null;
    throw err;
  }));

/** The painted cover each song has, by slug: usually its own, sometimes that of the same song in another book (see covers.ts). */
export const loadCoverMap = (): Promise<Record<string, string>> => load("covers.json");

/** Page colours picked from the pictures (packages/corpus/scripts/cover-colors.py), by song and by theme. */
export interface CoverColors {
  covers: Record<string, string>;
  themes: Record<string, string>;
}
export const loadCoverColors = (): Promise<CoverColors> => load("cover-colors.json");
