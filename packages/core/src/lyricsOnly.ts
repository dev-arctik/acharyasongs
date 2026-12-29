// packages/core/src/lyricsOnly.ts
// Makes a copy of a song that carries only its original lyrics, for the public app: the lyrics are long out of copyright, but the English around them belongs to its translators.
// The source also keeps English where lyrics should be (transcripts of talks, purports pasted under a verse, word-by-word notes), so emptying the translation field is not enough.

import type { Song } from "./types.js";

/** Common English words that never occur in the romanized lyrics. Words the two share ("he", "to", "are", "my", "have") are left out, because one match is enough to call a line English. */
const ENGLISH = new Set(
  ("the of and is with you your this that these those for from who whom which when where while was were has had his her him by please but not very " +
    "our shall will would should could can song sung sings purport translation lord they them their there then than we what how us thy thou thee " +
    "all only through upon into because about after before between without within always never whose being been am does did " +
    "good means called chorus vocal drum harmonium introduction prayer prayers day night chant chanting glory ready").split(" "),
);

/** "gopa--of the cowherd men; jana--transcendental": a list of word meanings. */
const WORD_MEANINGS = /\p{L}\s*(--|—)\s*\p{L}[^\n]*;|\p{L} [-–] \p{L}[^\n]*;/u;

/** "(Refrain)", "(First refrain)": a label on the lyrics rather than a translation of them. */
const REFRAIN_LABEL = /^\s*\([^)]*refrain[^)]*\)\s*$/i;

export function isEnglishLine(line: string): boolean {
  if (REFRAIN_LABEL.test(line)) return false;
  if (WORD_MEANINGS.test(line)) return true;
  // Letters outside plain ASCII stay part of the word, so "thē" is not read as "the". So do hyphens: Sanskrit joins words with them, and "am-mayāni" is not the English "am".
  return (line.toLowerCase().match(/[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*/gu) ?? []).some((word) => ENGLISH.has(word));
}

/** A verse up to its first English line. What follows one is commentary, even where it quotes the lyrics again. */
function lyricsOf(text: string): string {
  const lines = text.split("\n");
  const end = lines.findIndex(isEnglishLine);
  return (end === -1 ? lines : lines.slice(0, end)).join("\n").trim();
}

export function lyricsOnly(song: Song): Song {
  const verses = song.verses.map((v) => ({ ...v, text: lyricsOf(v.text) })).filter((v) => v.text !== "");
  return { ...song, verses, translation: [], translationMissing: true, glossary: [] };
}
