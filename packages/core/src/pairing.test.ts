// packages/core/src/pairing.test.ts
// The mismatch policy is the most consequential rule in the codebase: a wrong translation on
// a verse of scripture is undetectable to the reader. These tests exist to keep it honest.

import { describe, expect, it } from "vitest";

import { pairSong } from "./pairing.js";
import type { GlossaryLine, TranslationLine, Verse } from "./types.js";

const v = (n: number, text = `verse ${n}`): Verse => ({ n, text, numbered: true });
const t = (n: number, text = `translation ${n}`, numbered = true): TranslationLine => ({ n, text, numbered });
const g = (n: number, text = `gloss ${n}`): GlossaryLine => ({ n, text });

describe("pairSong", () => {
  it("pairs by number when the counts agree", () => {
    const p = pairSong({ verses: [v(1), v(2)], translation: [t(1), t(2)], glossary: [] });
    expect(p.rows.map((r) => r.translation?.text)).toEqual(["translation 1", "translation 2"]);
    expect(p.incomplete).toBe(false);
  });

  it("never shifts a translation onto the wrong verse when counts disagree", () => {
    // 9 verses, 7 translations — positional pairing would put translation 8 on verse 8.
    const verses = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => v(n));
    const translation = [1, 2, 3, 4, 5, 6, 7].map((n) => t(n));
    const p = pairSong({ verses, translation, glossary: [] });
    expect(p.rows).toHaveLength(9);
    expect(p.rows[7]!.translation).toBeNull();
    expect(p.rows[8]!.translation).toBeNull();
    for (const row of p.rows) {
      if (row.translation) expect(row.translation.n).toBe(row.n);
    }
  });

  it("keeps a verse whose translation is missing, rather than hiding it", () => {
    const p = pairSong({ verses: [v(1), v(2), v(3)], translation: [t(1), t(3)], glossary: [] });
    expect(p.rows).toHaveLength(3);
    expect(p.rows[1]!.verse.text).toBe("verse 2");
    expect(p.rows[1]!.translation).toBeNull();
    expect(p.incomplete).toBe(true);
  });

  it("treats a single unnumbered translation as covering the whole song", () => {
    const p = pairSong({ verses: [v(1), v(2), v(3)], translation: [t(0, "the whole thing", false)], glossary: [] });
    expect(p.wholeSongTranslation).toBe("the whole thing");
    expect(p.rows.every((r) => r.translation === null)).toBe(true);
  });

  it("surfaces a numbered translation with no matching verse instead of dropping it", () => {
    const p = pairSong({ verses: [v(1), v(2)], translation: [t(1), t(2), t(7)], glossary: [] });
    expect(p.orphanTranslations.map((o) => o.n)).toEqual([7]);
  });

  it("does not pin unnumbered prose to verse 1 when the extractor keys it there", () => {
    // Older extracts keyed unnumbered prose as n: 1; the flag, not the key, decides.
    const p = pairSong({ verses: [v(1), v(2), v(3)], translation: [t(1, "prose about the song", false)], glossary: [] });
    expect(p.wholeSongTranslation).toBe("prose about the song");
    expect(p.rows[0]!.translation).toBeNull();
  });

  it("pairs an unnumbered refrain with its unnumbered translation, apart from verse 1", () => {
    const refrain: Verse = { n: 0, text: "(refrain) …", numbered: false };
    const p = pairSong({ verses: [refrain, v(1)], translation: [t(0, "Refrain: …", false), t(1)], glossary: [] });
    expect(p.wholeSongTranslation).toBeNull();
    expect(p.rows.map((r) => r.translation?.text)).toEqual(["Refrain: …", "translation 1"]);
  });

  it("keeps a second translation with the same number instead of dropping it", () => {
    const p = pairSong({ verses: [v(1), v(2)], translation: [t(1, "first"), t(1, "second"), t(2)], glossary: [] });
    expect(p.rows[0]!.translation?.text).toBe("first");
    expect(p.orphanTranslations.map((o) => o.text)).toEqual(["second"]);
  });

  it("reports a song with no translation as missing, not as empty rows", () => {
    const p = pairSong({ verses: [v(1), v(2)], translation: [], glossary: [] });
    expect(p.translationMissing).toBe(true);
    expect(p.rows).toHaveLength(2);
    expect(p.incomplete).toBe(false);
  });

  it("attaches glossaries by number too", () => {
    const p = pairSong({ verses: [v(1), v(2)], translation: [t(1)], glossary: [g(2)] });
    expect(p.rows[0]!.glossary).toBeNull();
    expect(p.rows[1]!.glossary?.text).toBe("gloss 2");
  });

  it("handles a song with no verses without throwing", () => {
    const p = pairSong({ verses: [], translation: [], glossary: [] });
    expect(p.rows).toEqual([]);
    expect(p.translationMissing).toBe(true);
  });
});
