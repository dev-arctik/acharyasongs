// packages/core/src/lyricsOnly.test.ts
// The public app must carry no English translation, and must not lose lyrics that only look like English.

import { describe, expect, it } from "vitest";

import { isEnglishLine, lyricsOnly } from "./lyricsOnly.js";
import type { Song } from "./types.js";

const song = (texts: string[]): Song => ({
  id: "s", slug: "s", title: "S", altTitle: null, composerId: null, composerName: null, book: null, origin: "standalone", kind: "song", reference: null, recordedAs: null, language: "bengali",
  verses: texts.map((text, i) => ({ n: i + 1, text, numbered: true })),
  translation: [{ n: 1, text: "An English line", numbered: true }],
  glossary: [{ n: 1, text: "jaya--glory" }],
  recordings: [], hasAudio: false, translationMissing: false, theme: "default",
});

describe("isEnglishLine", () => {
  it("knows English prose and word meanings", () => {
    expect(isEnglishLine("This song is sung in the morning.")).toBe(true);
    expect(isEnglishLine("nanda--a name; mocaka--one freeing")).toBe(true);
    expect(isEnglishLine("āra - or; dhārā - floods")).toBe(true);
  });

  it("leaves lyrics alone, even with words English shares", () => {
    for (const line of ["he rādhe he kṛṣṇa", "āmi to’ tomāra, tumi to’ āmāra", "are mora are mora gora dvija-mani", "ekhona ki have gati?", "nāma-cintāmaṇi - kṛṣṇa", "na hy am-mayāni tīrthāni"]) {
      expect(isEnglishLine(line), line).toBe(false);
    }
  });

  it("reads a refrain label or a repeat count as part of the lyrics", () => {
    expect(isEnglishLine("(First Refrain)")).toBe(false);
    expect(isEnglishLine("bolo hari bolo (3 times)")).toBe(false);
  });
});

describe("lyricsOnly", () => {
  it("drops the translation and the word meanings", () => {
    expect(lyricsOnly(song(["jaya jaya"]))).toMatchObject({ translation: [], glossary: [], translationMissing: true, verses: [{ n: 1, text: "jaya jaya" }] });
  });

  it("cuts a verse where commentary starts, with any lyrics quoted after it", () => {
    expect(lyricsOnly(song(["jaya rādhe\njaya kṛṣṇa\n\nThis is the purport.\njaya rādhe"])).verses[0]!.text).toBe("jaya rādhe\njaya kṛṣṇa");
  });

  it("drops a verse that was all English and keeps the numbers of the others", () => {
    expect(lyricsOnly(song(["The Lord is calling.", "jīv jāgo"])).verses).toEqual([{ n: 2, text: "jīv jāgo", numbered: true }]);
  });

  it("does not change the song it was given", () => {
    const original = song(["The Lord is calling."]);
    lyricsOnly(original);
    expect(original.translation).toHaveLength(1);
    expect(original.verses).toHaveLength(1);
  });
});
