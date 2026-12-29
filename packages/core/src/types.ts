// packages/core/src/types.ts
// Canonical data model shared by the web and mobile apps.
// A Song is a composition; Composers wrote them and Performers sang them — two distinct followable entities.
// The extract script in packages/corpus is the only thing that produces these shapes.

/** Attribution for an image. Required by every licence here that permits reuse at all. */
export interface ImageCredit {
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  /** True when cropped or resized — CC BY-SA requires saying so. */
  modified?: boolean;
  /** Not every likeness is a photograph; one of these is a drawn portrait. */
  medium?: "photograph" | "illustration";
  /**
   * "licensed" means a licence explicitly permits this use. "attributed" means it does not —
   * the image is credited and linked, and would come down on request. Worth distinguishing:
   * if a complaint arrives, this field says exactly which images to look at.
   */
  status?: "licensed" | "attributed";
}

/** The acarya who wrote a song. 54 of them. Followable, like a songwriter. */
export interface Composer {
  id: string;
  name: string;
  songCount: number;
  /** Years as commonly given; "c." marks a traditional rather than documented date. */
  lived?: string;
  /** One line, for a card or list. */
  summary?: string;
  /** A short paragraph, for the acarya's own page. */
  bio?: string;
  photoUrl?: string;
  photoCredit?: ImageCredit;
}

/** The devotee who sang a recording. 73 of them once duplicate names are merged. Followable, like an artist. */
export interface Performer {
  id: string;
  name: string;
  recordingCount: number;
  /** True for collective credits such as "Vaishnavas" — real, but not a person to follow. */
  isGroup: boolean;
  /** Distinct compositions, which is smaller than recordingCount when they recorded a song twice. */
  songCount: number;
  /** The acaryas they sing most, with counts. Derived, so it is true by construction. */
  topComposers: { name: string; count: number }[];
  /** The songbooks they draw from most. */
  topBooks: { name: string; count: number }[];
  /**
   * A licensed photograph. Empty by default: these are living people, and a picture of someone
   * belongs to them. See packages/corpus/src/singers.ts for how to add one.
   */
  photoUrl?: string;
  /** Attribution for photoUrl. Licences that permit reuse almost always require it. */
  photoCredit?: ImageCredit;
  /** Years, where documented. */
  lived?: string;
  /** One line for a card or list. */
  summary?: string;
  /** A short paragraph, written from published sources where they exist. */
  note?: string;
}

/** One sung rendition of a Song. */
export interface Recording {
  id: string;
  performerId: string;
  /** Denormalized so a recording row renders without a second lookup. */
  performerName: string;
  url: string;
  source: RecordingSource;
  /** Null until the file is probed; the source data carries no durations. */
  durationSec: number | null;
}

/** Where the audio is hosted. "user" is a recording the listener added themselves. */
export type RecordingSource = "idt" | "r2" | "other" | "user";

/** One numbered stanza of romanized IAST text, as it appears in the source. */
export interface Verse {
  n: number;
  text: string;
  /** False when the source gave no number and we assigned one positionally. */
  numbered: boolean;
  /** Where the verse stands in scripture, "SB 1.8.18". Shown instead of the number, because that is how a verse is known and looked up. */
  ref?: string;
}

/** The English rendering of the verse sharing the same number. */
export interface TranslationLine {
  n: number;
  text: string;
  /** False when the source gave no number (a refrain, or prose about the whole song) and the key was assigned. */
  numbered: boolean;
}

/** Word-by-word meanings, present only in the songbook texts. */
export interface GlossaryLine {
  n: number;
  text: string;
}

import type { SongTheme } from "./themes.js";
import type { SimilarityBoost } from "./similarity.js";

export type SongLanguage = "bengali" | "sanskrit" | "odia" | "hindi" | "unknown";

/** Which source region a song came from. Determines what fields it can have. */
export type SongOrigin = "standalone" | "book" | "prabhupada" | "scripture";

/** A prayer is spoken by someone in scripture; slokas are a set of verses to learn, such as a chapter of the Gita. Both are kept out of anything the app plays unasked. */
export type SongKind = "song" | "prayer" | "slokas";

/** Position of a song inside one of the collected songbooks. */
export interface BookRef {
  bookId: string;
  bookName: string;
  chapter: number;
  chapterName: string;
  index: number;
}

/** A composition. The lyrics are the primary entity, not the audio. */
export interface Song {
  id: string;
  slug: string;
  title: string;
  /** Short display name where the source provided one (`vname`). */
  altTitle: string | null;
  composerId: string | null;
  composerName: string | null;
  book: BookRef | null;
  origin: SongOrigin;
  kind: SongKind;
  /** Where it comes from in scripture ("SB 1.8.18-43"), or who compiled it. */
  reference: string | null;
  /** The slug of the same song with recordings, when this text had none of its own and borrows them. See sameWords.ts. */
  recordedAs: string | null;
  language: SongLanguage;
  verses: Verse[];
  translation: TranslationLine[];
  glossary: GlossaryLine[];
  recordings: Recording[];
  hasAudio: boolean;
  /** True when the source carried no translation at all — the reader sees lyrics only. */
  translationMissing: boolean;
  /** Derived from the song's own imagery; selects its artwork. See core/themes.ts. */
  theme: SongTheme;
}

/** The lightweight row shipped in index.json. Never carries verse text. */
export interface SongSummary {
  id: string;
  slug: string;
  title: string;
  composerName: string | null;
  bookName: string | null;
  kind: SongKind;
  reference: string | null;
  recordedAs: string | null;
  /** First line of the first verse — what a search result shows under the title. */
  incipit: string;
  hasAudio: boolean;
  recordingCount: number;
  theme: SongTheme;
}

/** A ready-made list the tradition already uses, such as the songs of the temple day. Taken from the source, never made up here. */
export interface Collection {
  id: string;
  name: string;
  /** One line about it. */
  about: string;
  /** `title` is "" where the list needs no headings. */
  sections: { title: string; songs: CollectionEntry[] }[];
}

export interface CollectionEntry {
  slug: string;
  /** What devotees call it, where that is not its title: "Mangal Arati" is Samsara Davanala. */
  label?: string;
}

export interface Chapter {
  name: string;
  index: number;
  songSlugs: string[];
}

export interface Book {
  id: string;
  name: string;
  chapters: Chapter[];
  songCount: number;
}

/** What the app knows about a listener's taste. Drives orderRecordings(). */
export interface ListenerPrefs {
  followedPerformerIds: string[];
  followedComposerIds: string[];
  /** performerId -> how many of the listener's playlist songs feature them. */
  playlistPerformerCounts: Record<string, number>;
  /** performerId -> faded count of real listens (see taste.ts). Replaces raw play counts, which counted a two-second skip as a listen. */
  listenScores: Record<string, number>;
  /** songSlug -> performerId -> the listener's verdict on that voice for that song; negative after early skips. */
  songVoiceScores: Record<string, Record<string, number>>;
  /** performerId -> closeness to a singer the listener likes, for singers they have no history with. */
  similarity: Record<string, SimilarityBoost>;
  /** performerIds, most recent first. */
  recentPerformerIds: string[];
}

/** A listener's saved collection. Holds songs, never recordings — the performer is chosen at play time. */
export interface Playlist {
  id: string;
  name: string;
  songSlugs: string[];
  createdAt: string;
  updatedAt: string;
}

export function emptyPrefs(): ListenerPrefs {
  return {
    followedPerformerIds: [],
    followedComposerIds: [],
    playlistPerformerCounts: {},
    listenScores: {},
    songVoiceScores: {},
    similarity: {},
    recentPerformerIds: [],
  };
}
