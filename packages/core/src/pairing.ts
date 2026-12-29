// packages/core/src/pairing.ts
// Lines a song's verses up with their translations and word-by-word glossaries for rendering.
// Never pairs positionally: attaching the wrong English meaning to a verse of scripture is a
// failure a reader cannot detect, which makes it worse than showing no translation at all.

import type { GlossaryLine, Song, TranslationLine, Verse } from "./types.js";

export interface VerseRow {
  n: number;
  verse: Verse;
  /** Null when this verse has no translation. The slot stays visible; it is not collapsed. */
  translation: TranslationLine | null;
  glossary: GlossaryLine | null;
}

export interface PairedSong {
  rows: VerseRow[];
  /** A translation the source gave without numbering — it covers the whole song, not one verse. */
  wholeSongTranslation: string | null;
  /** Numbered translations with no matching verse. Shown after the verses rather than dropped. */
  orphanTranslations: TranslationLine[];
  /** True when no translation exists at all. The reader sees lyrics only, honestly. */
  translationMissing: boolean;
  /** True when the counts disagree — useful for a quiet note, never for hiding anything. */
  incomplete: boolean;
}

export function pairSong(song: Pick<Song, "verses" | "translation" | "glossary">): PairedSong {
  const { verses, translation, glossary } = song;

  // The first translation per number pairs with the verse; any later one with the same number
  // is kept for "Further translation" below rather than silently lost.
  const byNumber = new Map<number, TranslationLine>();
  for (const t of translation) if (!byNumber.has(t.n)) byNumber.set(t.n, t);
  const glossByNumber = new Map<number, GlossaryLine>();
  for (const g of glossary) if (!glossByNumber.has(g.n)) glossByNumber.set(g.n, g);

  // A single unnumbered translation describes the whole song. Splitting it across verses
  // would mean guessing which sentence belongs to which stanza. The source's own flag decides,
  // not the assigned key; the one exception is an unnumbered verse (a refrain) sharing that key.
  const only = translation.length === 1 ? translation[0]! : null;
  const unnumbered = only !== null && !only.numbered && verses.length > 1 && !hasUnnumberedVerse(verses, only.n);
  const wholeSongTranslation = unnumbered ? translation[0]!.text : null;

  const rows: VerseRow[] = verses.map((verse) => ({
    n: verse.n,
    verse,
    translation: unnumbered ? null : byNumber.get(verse.n) ?? null,
    glossary: glossByNumber.get(verse.n) ?? null,
  }));

  const paired = new Set(rows.map((r) => r.translation));
  const orphanTranslations = unnumbered ? [] : translation.filter((t) => !paired.has(t));

  const pairedCount = rows.filter((r) => r.translation !== null).length;
  return {
    rows,
    wholeSongTranslation,
    orphanTranslations,
    translationMissing: translation.length === 0,
    incomplete: translation.length > 0 && pairedCount < rows.length,
  };
}

function hasUnnumberedVerse(verses: readonly Verse[], n: number): boolean {
  return verses.some((v) => v.n === n && !v.numbered);
}
