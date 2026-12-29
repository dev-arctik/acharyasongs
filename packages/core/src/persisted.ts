// packages/core/src/persisted.ts
// The shapes the apps persist on the listener's device (listener state, reading preferences) and the guards that read them back.
// Stored JSON is untrusted: an older build, a hand edit or a half-written value can leave any field the wrong type, so every field is checked on its own and falls back on its own.

import { emptyTaste, type Signal, type Taste } from "./taste.js";
import type { Playlist } from "./types.js";

/** Everything the app records about one listener. The web app keeps it in localStorage; the mobile app will keep the same shape. */
export interface ListenerState {
  followedPerformerIds: string[];
  followedComposerIds: string[];
  likedSongSlugs: string[];
  playlists: Playlist[];
  /** Real listens and skips, fading with time (taste.ts). Replaces the old playCounts field, which counted every press of play. */
  taste: Taste;
  recentPerformerIds: string[];
  recentSongSlugs: string[];
  /**
   * slug -> the performers of that saved song, recorded when it was saved. The playlist weight is derived from this and likedSongSlugs (savedPerformerCounts), never stored as a counter.
   * Replaces the old playlistPerformerCounts field, which drifted when a save and an unsave passed different performer lists; a stored value of it is ignored.
   */
  likedSongPerformers: Record<string, string[]>;
}

export function emptyListenerState(): ListenerState {
  return {
    followedPerformerIds: [],
    followedComposerIds: [],
    likedSongSlugs: [],
    playlists: [],
    taste: emptyTaste(),
    recentPerformerIds: [],
    recentSongSlugs: [],
    likedSongPerformers: {},
  };
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Keeps the string entries of an array; anything that is not an array becomes empty. */
function strings(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

/** Keeps entries whose value is a finite, non-negative number; anything else is dropped. */
function counts(v: unknown): Record<string, number> {
  if (!isRecord(v)) return {};
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(v)) {
    if (typeof n === "number" && Number.isFinite(n) && n >= 0) out[k] = n;
  }
  return out;
}

function stringLists(v: unknown): Record<string, string[]> {
  if (!isRecord(v)) return {};
  const out: Record<string, string[]> = {};
  for (const [k, list] of Object.entries(v)) {
    if (Array.isArray(list)) out[k] = strings(list);
  }
  return out;
}

function signal(v: unknown): Signal | null {
  if (!isRecord(v)) return null;
  const { score, at } = v;
  return typeof score === "number" && Number.isFinite(score) && typeof at === "number" && Number.isFinite(at) ? { score, at } : null;
}

function signals(v: unknown): Record<string, Signal> {
  if (!isRecord(v)) return {};
  const out: Record<string, Signal> = {};
  for (const [k, s] of Object.entries(v)) {
    const ok = signal(s);
    if (ok) out[k] = ok;
  }
  return out;
}

/** Old builds have no taste; they kept raw play counts. Those become a starting score, capped so one old obsession does not outrank everything learnt from now on. */
const LEGACY_PLAY_CAP = 10;

function taste(raw: Record<string, unknown>, now: number): Taste {
  if (isRecord(raw.taste)) {
    const songVoices: Record<string, Record<string, Signal>> = {};
    if (isRecord(raw.taste.songVoices)) {
      for (const [slug, voices] of Object.entries(raw.taste.songVoices)) {
        const ok = signals(voices);
        if (Object.keys(ok).length > 0) songVoices[slug] = ok;
      }
    }
    return { performers: signals(raw.taste.performers), performerSkips: signals(raw.taste.performerSkips), songVoices };
  }
  const performers: Record<string, Signal> = {};
  for (const [id, n] of Object.entries(counts(raw.playCounts))) {
    if (n > 0) performers[id] = { score: Math.min(n, LEGACY_PLAY_CAP), at: now };
  }
  return { performers, performerSkips: {}, songVoices: {} };
}

function playlists(v: unknown): Playlist[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((p): Playlist[] => {
    if (!isRecord(p) || typeof p.id !== "string" || typeof p.name !== "string") return [];
    return [{
      id: p.id,
      name: p.name,
      songSlugs: strings(p.songSlugs),
      createdAt: typeof p.createdAt === "string" ? p.createdAt : "",
      updatedAt: typeof p.updatedAt === "string" ? p.updatedAt : "",
    }];
  });
}

/** Reads stored listener state. Never throws: a bad field resets that field only, so one corrupt value cannot cost the listener their follows. */
export function sanitizeListenerState(raw: unknown, now: number = Date.now()): ListenerState {
  if (!isRecord(raw)) return emptyListenerState();
  return {
    followedPerformerIds: strings(raw.followedPerformerIds),
    followedComposerIds: strings(raw.followedComposerIds),
    likedSongSlugs: strings(raw.likedSongSlugs),
    playlists: playlists(raw.playlists),
    taste: taste(raw, now),
    recentPerformerIds: strings(raw.recentPerformerIds),
    recentSongSlugs: strings(raw.recentSongSlugs),
    likedSongPerformers: stringLists(raw.likedSongPerformers),
  };
}

/* ---------------------------------------------------------------- reading preferences */

export const TEXT_SIZES = ["s", "m", "l", "xl"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export const READER_THEMES = ["auto", "day", "night"] as const;
export type ReaderTheme = (typeof READER_THEMES)[number];

export interface ReaderPrefs {
  textSize: TextSize;
  showTranslation: boolean;
  showGlossary: boolean;
  theme: ReaderTheme;
}

export const DEFAULT_READER_PREFS: ReaderPrefs = {
  textSize: "m",
  showTranslation: true,
  showGlossary: false,
  theme: "auto",
};

const oneOf = <T extends string>(allowed: readonly T[], v: unknown, fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;

/** Reads stored reading preferences, field by field, falling back to the default for anything unrecognised. */
export function sanitizeReaderPrefs(raw: unknown): ReaderPrefs {
  if (!isRecord(raw)) return { ...DEFAULT_READER_PREFS };
  const d = DEFAULT_READER_PREFS;
  return {
    textSize: oneOf(TEXT_SIZES, raw.textSize, d.textSize),
    showTranslation: typeof raw.showTranslation === "boolean" ? raw.showTranslation : d.showTranslation,
    showGlossary: typeof raw.showGlossary === "boolean" ? raw.showGlossary : d.showGlossary,
    theme: oneOf(READER_THEMES, raw.theme, d.theme),
  };
}
