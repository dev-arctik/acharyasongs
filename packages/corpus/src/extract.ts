// packages/corpus/src/extract.ts
// Pulls the source bundle, parses the song literals out of it, and writes normalized JSON to data/.
// Output is gitignored — every contributor runs this once after cloning.
// This is the only place that knows about the source app's data shape; everything downstream sees packages/core types.

import { createHash } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  detectTheme,
  fold,
  lyricsOnly,
  matchByWords,
  slugify,
  uniqueSlug,
  type Book,
  type Collection,
  type Composer,
  type GlossaryLine,
  type Performer,
  type Recording,
  type RecordingSource,
  type Song,
  type SongKind,
  type SongLanguage,
  type SongOrigin,
  type TranslationLine,
  type Verse,
} from "@acharyasongs/core";

import { ACARYA_BY_ID } from "./acaryas.js";
import { LISTS } from "./collections.js";
import { SINGER_BY_ID } from "./singers.js";
import { writeSongs } from "./writeSongs.js";

const SOURCE_BUNDLE = "https://vsnectar.web.app/assets/index-WsiKjwYF.js";
const KNOWN_SHA256 = "6016afbd1053131f1502d97d08c49a461a82f0829fc47a1b049b03396dd472a1";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, "..");
const CACHE = join(PKG, ".cache", "bundle.js");
const OUT = join(PKG, "data");
const LYRICS_ONLY_OUT = join(PKG, "data-lyrics-only");
const COVERS = join(PKG, "covers");
/** Images every app needs, published beside the corpus so web and mobile load them from one place: portraits (named by photoUrl) and one artwork per song theme. */
const SHARED_IMAGES = ["singers", "art"] as const;

/* -------------------------------------------------------------------------- */
/* Source acquisition                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Returns the bundle text, preferring the local cache. The source filename is content-hashed,
 * so it will 404 the day vsnectar redeploys — the cache is what keeps this script reproducible.
 */
async function getBundle(): Promise<string> {
  if (existsSync(CACHE)) {
    const text = await readFile(CACHE, "utf8");
    reportHash(text, "cache");
    return text;
  }
  console.log(`fetching ${SOURCE_BUNDLE}`);
  const res = await fetch(SOURCE_BUNDLE);
  if (!res.ok) {
    throw new Error(`Bundle fetch failed (${res.status}). The hashed filename has probably changed — open https://vsnectar.web.app and read the new <script src> from index.html.`);
  }
  const text = await res.text();
  await mkdir(dirname(CACHE), { recursive: true });
  await writeFile(CACHE, text, "utf8");
  reportHash(text, "network");
  return text;
}

function reportHash(text: string, origin: string): void {
  const sha = createHash("sha256").update(text, "utf8").digest("hex");
  if (sha === KNOWN_SHA256) {
    console.log(`bundle ok (${origin}, sha256 matches pinned snapshot)`);
  } else {
    console.warn(`bundle sha256 differs from the pinned snapshot — the source app changed.\n  expected ${KNOWN_SHA256}\n  actual   ${sha}\n  Counts below may not match docs/overview.md.`);
  }
}

/* -------------------------------------------------------------------------- */
/* Literal scanning                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Walks a minified JS source from `start` and returns the index just past the
 * matching close bracket, stepping over template literals and quoted strings.
 * Hand-rolled rather than regex: the song bodies contain backticks, real
 * newlines and diacritics that shred naive pattern matching.
 */
export function scanBalanced(src: string, start: number): number {
  const open = src[start];
  if (open !== "[" && open !== "{") throw new Error(`scanBalanced must start at [ or {, got ${open}`);
  let depth = 0;
  let i = start;
  while (i < src.length) {
    const c = src[i];
    if (c === "`" || c === '"' || c === "'") {
      i = skipString(src, i);
      continue;
    }
    if (c === "[" || c === "{") depth++;
    else if (c === "]" || c === "}") {
      depth--;
      if (depth === 0) return i + 1;
    }
    i++;
  }
  throw new Error("unbalanced literal — the bundle shape changed");
}

function skipString(src: string, i: number): number {
  const quote = src[i];
  i++;
  while (i < src.length) {
    if (src[i] === "\\") {
      i += 2;
      continue;
    }
    if (src[i] === quote) return i + 1;
    i++;
  }
  throw new Error("unterminated string literal");
}

type Literal = string | Literal[] | { [k: string]: Literal };

/**
 * Parses one JS object/array/string literal starting at `i`. Values are only ever
 * strings, arrays and objects in this data, so nothing else is supported on purpose —
 * an unexpected token should fail loudly rather than be silently coerced.
 */
function parseLiteral(src: string, i: number): [Literal, number] {
  i = skipWs(src, i);
  const c = src[i];

  if (c === "[") {
    const out: Literal[] = [];
    i++;
    for (;;) {
      i = skipWs(src, i, true);
      if (src[i] === "]") return [out, i + 1];
      const [v, next] = parseLiteral(src, i);
      out.push(v);
      i = next;
    }
  }

  if (c === "{") {
    const out: Record<string, Literal> = {};
    i++;
    for (;;) {
      i = skipWs(src, i, true);
      if (src[i] === "}") return [out, i + 1];
      const key = readKey(src, i);
      i = key.next;
      const [v, next] = parseLiteral(src, i);
      out[key.name] = v;
      i = next;
    }
  }

  if (c === "`" || c === '"' || c === "'") {
    const end = skipString(src, i);
    return [decodeString(src.slice(i + 1, end - 1)), end];
  }

  throw new Error(`unexpected token ${JSON.stringify(src.slice(i, i + 40))}`);
}

function skipWs(src: string, i: number, commas = false): number {
  while (i < src.length && (src[i] === " " || src[i] === "\n" || src[i] === "\t" || src[i] === "\r" || (commas && src[i] === ","))) i++;
  return i;
}

function readKey(src: string, i: number): { name: string; next: number } {
  if (src[i] === "`" || src[i] === '"' || src[i] === "'") {
    const end = skipString(src, i);
    const name = src.slice(i + 1, end - 1);
    return { name, next: skipWs(src, end) + 1 };
  }
  const m = /^[A-Za-z_$][\w$]*/.exec(src.slice(i));
  if (!m) throw new Error(`unreadable object key at ${JSON.stringify(src.slice(i, i + 40))}`);
  let j = i + m[0].length;
  j = skipWs(src, j);
  if (src[j] !== ":") throw new Error(`expected : after key ${m[0]}`);
  return { name: m[0], next: j + 1 };
}

const ESCAPES: Record<string, string> = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", v: "\v", "0": "\0" };

function decodeString(raw: string): string {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] !== "\\") {
      out += raw[i];
      continue;
    }
    const n = raw[++i];
    if (n === "u") {
      out += String.fromCodePoint(parseInt(raw.slice(i + 1, i + 5), 16));
      i += 4;
    } else if (n === "x") {
      out += String.fromCodePoint(parseInt(raw.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      out += ESCAPES[n] ?? n;
    }
  }
  return out;
}

/**
 * Finds `marker`, then parses the literal whose opening bracket falls at or after the
 * marker's START — not its end, or we would step into the first nested literal instead.
 */
function regionAt(src: string, marker: string, openChar: "[" | "{"): Literal {
  const at = src.indexOf(marker);
  if (at === -1) throw new Error(`region marker not found: ${marker}`);
  const open = src.indexOf(openChar, at);
  if (open === -1) throw new Error(`no ${openChar} after marker: ${marker}`);
  const [value] = parseLiteral(src, open);
  return value;
}

/* -------------------------------------------------------------------------- */
/* Body parsing                                                                */
/* -------------------------------------------------------------------------- */

export interface ParsedBody {
  verses: Verse[];
  translation: TranslationLine[];
  glossary: GlossaryLine[];
  translationMissing: boolean;
}

/**
 * Splits one source `body` blob into verses, translation lines and (for the songbooks)
 * word-by-word glossary lines.
 *
 * Two formats exist, and which one a record uses is decided by its source region:
 *
 *   Marker style (standalone songs and the Prabhupada recordings):
 *     (1)\ndoyāl nitāi caitanya…\n(2)\n…\nTRANSLATION\n1) Nitai and…
 *
 *   Songbook style (the 19 collected books):
 *     Song 1\n\nText 1\n\n<verse>\n\n<word-by-word>\n\n<translation>\nText 2…
 *
 * Where the two halves disagree we keep every verse and leave the translation slot empty.
 * Dropping the song would lose devotional text over a formatting defect, and pairing
 * positionally would attach the wrong English meaning to a verse of scripture — which a
 * reader has no way to detect. An absent translation is honest; a wrong one is not.
 */
export function parseBody(body: string, title?: string): ParsedBody {
  const text = (body ?? "").replace(/\r\n/g, "\n").trim();
  if (!text) return { verses: [], translation: [], glossary: [], translationMissing: true };
  return /^[ \t]*Text\s+\d+\b/m.test(text) ? parseSongbookBody(text) : parseMarkerBody(text, title);
}

function parseMarkerBody(text: string, title?: string): ParsedBody {
  const [versePart, ...rest] = text.split(/^\s*TRANSLATION\s*$/m);
  const transPart = rest.join("\n").trim();

  let head = versePart.trim();
  // Some Prabhupada records repeat the title as the first line — drop it, it is not a verse.
  // Compared as slugs, because the repeat often differs in diacritics or hyphens ("Aruṇodaya-kīrtana 3").
  if (title) {
    const firstLine = head.split("\n", 1)[0]?.trim();
    if (firstLine && slugify(firstLine) === slugify(title)) head = head.slice(head.indexOf("\n") + 1).trim();
  }

  const verses = splitNumbered(head, /^\s*\((\d+)\)\s*$/).map((b) => ({
    n: b.n,
    text: cleanVerse(b.text),
    numbered: b.numbered,
  })).filter((v) => v.text.length > 0);

  const translation: TranslationLine[] = transPart
    ? splitNumbered(transPart, /^\s*(\d+)\)\s*/, true)
        .map((b) => ({ n: b.n, text: b.text.trim(), numbered: b.numbered }))
        .filter((t) => t.text.length > 0)
    : [];

  return { verses, translation, glossary: [], translationMissing: translation.length === 0 };
}

/** The key for content the source left unnumbered; real verse numbers start at 1. */
const UNNUMBERED = 0;

interface Block {
  n: number;
  text: string;
  numbered: boolean;
}

/**
 * Splits text on a numbering marker. `inline` handles translations where the number
 * prefixes the same line as the text ("1) Nitai and…") rather than sitting alone.
 * Unnumbered content before the first marker (a "(refrain)" block, or the "Refrain:" line of the
 * translation) becomes one block keyed 0 and flagged numbered:false. Keying it 1 collided with the
 * real first verse, which put the refrain's translation under verse 1 and lost verse 1's own.
 */
function splitNumbered(text: string, marker: RegExp, inline = false): Block[] {
  const lines = text.split("\n");
  const blocks: Block[] = [];
  let current: Block | null = null;

  for (const line of lines) {
    const m = inline ? new RegExp(marker.source).exec(line) : marker.exec(line);
    if (m) {
      if (current) blocks.push(current);
      current = { n: Number(m[1]), text: inline ? line.slice(m[0].length) : "", numbered: true };
      continue;
    }
    if (!current) current = { n: UNNUMBERED, text: "", numbered: false };
    current.text += (current.text ? "\n" : "") + line;
  }
  if (current) blocks.push(current);
  return blocks;
}

function cleanVerse(text: string): string {
  // Stray "[" markers appear in a handful of Prabhupada bodies; they are not lyric content.
  return text.replace(/^\s*\[\s*$/gm, "").trim();
}

/** "SB 1.8.18", "BG 11.26-27": the line above every verse of scripture. */
const VERSE_REF = /^\s*((?:SB|BG)\s*\d+\.[\d.\s–-]*\d)\s*$/;

/**
 * Scripture style (the prayers and slokas): each verse sits under its reference, and the translations either follow each verse or come together at the end as "1) …".
 *
 * Where there are more or fewer numbered translations than verses, nothing says which belongs to which, so they are kept together as one text about the whole prayer rather than paired by guess.
 */
function parseScriptureBody(raw: string): ParsedBody {
  const verses: Verse[] = [];
  const translation: TranslationLine[] = [];
  const numbersThem = /^\s*TRANSLATION\s*\n\s*1\)/m.test(raw);
  let inTranslation = false;
  for (const line of raw.replace(/\r\n/g, "\n").split("\n")) {
    const ref = VERSE_REF.exec(line);
    if (ref) {
      verses.push({ n: verses.length + 1, text: "", numbered: true, ref: ref[1]!.replace(/\s+/g, " ") });
      inTranslation = false;
    } else if (/^\s*TRANSLATION\s*$/.test(line)) {
      inTranslation = true;
      if (!numbersThem) translation.push({ n: verses.length, text: "", numbered: true });
    } else if (inTranslation) {
      const opens = numbersThem ? /^\s*(\d+)\)\s*(.*)$/.exec(line) : null;
      if (opens) translation.push({ n: Number(opens[1]), text: opens[2]!, numbered: true });
      else if (translation.length > 0) translation.at(-1)!.text += `\n${line}`;
    } else if (verses.length > 0) {
      verses.at(-1)!.text += `\n${line}`;
    }
  }
  const tidy = <T extends { text: string }>(lines: T[]): T[] => lines.map((l) => ({ ...l, text: l.text.trim() })).filter((l) => l.text.length > 0);
  const told = tidy(translation);
  const paired = told.length === verses.length && told.every((t, i) => t.n === i + 1);
  return {
    verses: tidy(verses),
    translation: paired || told.length === 0 ? told : [{ n: UNNUMBERED, text: told.map((t) => t.text).join("\n\n"), numbered: false }],
    glossary: [],
    translationMissing: told.length === 0,
  };
}

function parseSongbookBody(raw: string): ParsedBody {
  // A few volumes break the marker across lines as "(2\n)" where they meant "Text 2".
  const text = raw.replace(/^\(\s*(\d+)\s*\n\s*\)\s*/gm, "Text $1 ");
  const lines = text.split("\n");
  // "Text 3" sometimes sits alone and sometimes carries content after it
  // ("Text 1 (Refrain) gauragga bihara-i…"). Capture the remainder either way.
  const marker = /^[ \t]*Text\s+(\d+)[ \t]*(.*)$/;

  const blocks: { n: number; text: string }[] = [];
  let current: { n: number; text: string } | null = null;
  for (const line of lines) {
    const m = marker.exec(line);
    if (m) {
      if (current) blocks.push(current);
      current = { n: Number(m[1]), text: m[2].trim() };
      continue;
    }
    if (current) current.text += (current.text ? "\n" : "") + line;
  }
  if (current) blocks.push(current);

  const verses: Verse[] = [];
  const translation: TranslationLine[] = [];
  const glossary: GlossaryLine[] = [];
  const seen = new Set<number>();
  const englishSong = isEnglishSong(blocks);

  for (const block of blocks) {
    const body = block.text.trim();
    if (!body) continue;

    if (!seen.has(block.n)) {
      // First appearance of this number is the verse, with the word-by-word gloss
      // mixed into it on its own lines in several volumes.
      seen.add(block.n);
      const lines2 = body.split("\n");
      const glossAt = glossLines(lines2);

      // Several volumes pack verse, word-by-word gloss and translation into one Text block
      // with nothing but indentation between them. The gloss lines are the reliable divider:
      // lyrics come before them, the English rendering after.
      const verseLines = glossAt.length ? lines2.slice(0, glossAt[0]) : lines2;
      const afterLines = glossAt.length ? lines2.slice(glossAt[glossAt.length - 1] + 1) : [];

      // Where no gloss divides them, the English sits in the same block after a blank line (or
      // is the whole block, when the source has no lyric for that number). Lyric runs up to the
      // first English paragraph; from there on it is translation. English-language songs skip this.
      const { lyric, english } = englishSong
        ? { lyric: verseLines.join("\n").trim(), english: "" }
        : splitLyricFromEnglish(verseLines.join("\n"));
      if (lyric) verses.push({ n: block.n, text: lyric, numbered: true });

      const glossText = glossAt.map((i) => lines2[i]).join("\n").trim();
      if (glossText) glossary.push({ n: block.n, text: glossText });

      const afterText = [english, afterLines.join("\n").trim()].filter(Boolean).join("\n\n");
      if (afterText) translation.push({ n: block.n, text: afterText, numbered: true });
      continue;
    }

    // A repeated number is that verse's translation — the books either interleave them
    // (Saranagati) or list every verse and then every translation (Vasudeva Ghosa's songs).
    const existing = translation.find((t) => t.n === block.n);
    if (existing) existing.text += `\n\n${body}`;
    else translation.push({ n: block.n, text: body, numbered: true });
  }

  translation.sort((a, b) => a.n - b.n);
  return { verses, translation, glossary, translationMissing: translation.length === 0 };
}

/**
 * Indices of a block's word-by-word gloss lines. Gloss wraps across lines in some volumes, and the
 * wrapped tail ("multitude; anvista--searched; …") is too short to pass isGlossary on its own, so a
 * line straight after a gloss line that still has a separator and a ";" counts as gloss too.
 */
function glossLines(lines: string[]): number[] {
  const at: number[] = [];
  lines.forEach((line, i) => {
    const continues = at[at.length - 1] === i - 1 && /;/.test(line) && /--|–|—|\s-\s/.test(line);
    if (isGlossary(line) || continues) at.push(i);
  });
  return at;
}

/**
 * Common English words, as a share of all words, tell an English paragraph from romanized Bengali
 * or Sanskrit. "he", "to", "o" and "are" are left out because they are also Bengali words.
 */
const ENGLISH_WORDS = new Set(
  "the and of is in who his you your my with by for that this was be not all from which have will one".split(" "),
);

function englishShare(paragraph: string): { words: number; share: number } {
  const words = fold(paragraph).match(/[a-z']+/g) ?? [];
  const hits = words.filter((w) => ENGLISH_WORDS.has(w)).length;
  return { words: words.length, share: words.length ? hits / words.length : 0 };
}

/** An English opening needs a clearer signal than a later paragraph, which already follows a lyric. */
function isEnglish(paragraph: string, threshold: number): boolean {
  const { words, share } = englishShare(paragraph);
  return words >= 5 && share >= threshold;
}

const OPENS_ENGLISH = 0.1;
const LATER_ENGLISH = 0.05;

function splitLyricFromEnglish(text: string): { lyric: string; english: string } {
  const paragraphs = text.trim().split(/\n\s*\n/);
  const cut = isEnglish(paragraphs[0] ?? "", OPENS_ENGLISH)
    ? 0
    : paragraphs.findIndex((p, i) => i > 0 && isEnglish(p, LATER_ENGLISH));
  if (cut === -1) return { lyric: text.trim(), english: "" };
  return { lyric: paragraphs.slice(0, cut).join("\n\n").trim(), english: paragraphs.slice(cut).join("\n\n").trim() };
}

/**
 * A few songbook songs are English poems (Srila Prabhupada's 1935 Vyasa-puja offering). Most of
 * their blocks open in English, and their lines are separated by blank lines, so they are left as
 * written rather than having every other line moved into the translation slot.
 */
function isEnglishSong(blocks: { n: number; text: string }[]): boolean {
  const seen = new Set<number>();
  const openings: string[] = [];
  for (const b of blocks) {
    const body = b.text.trim();
    if (!body || seen.has(b.n)) continue;
    seen.add(b.n);
    const lines = body.split("\n");
    const gloss = glossLines(lines);
    const lyric = (gloss.length ? lines.slice(0, gloss[0]) : lines).join("\n").trim();
    if (lyric) openings.push(lyric.split(/\n\s*\n/)[0]!);
  }
  return openings.filter((p) => isEnglish(p, OPENS_ENGLISH)).length * 2 > openings.length;
}

/**
 * Word-by-word glossaries are dense with "term–gloss;" pairs. The volumes variously use an
 * en dash, an em dash, a double hyphen or a spaced hyphen, so all four count. Prose translations never reach
 * this density, which is what keeps a glossary out of the translation slot.
 */
function isGlossary(text: string): boolean {
  const seps = (text.match(/--|–|—|\s-\s/g) ?? []).length;
  const semis = (text.match(/;/g) ?? []).length;
  return seps >= 3 && semis >= 2;
}

/* -------------------------------------------------------------------------- */
/* Normalization                                                               */
/* -------------------------------------------------------------------------- */

/** Collective credits that are real but are not a person to follow. */
const GROUP_CREDITS = new Set(["vaishnavas", "vaisnavas", "devotees", "various"]);

/**
 * Strips the "(01)" disambiguators the source uses when one performer has several
 * upload batches. "HG Jai Sachinandana Prabhu (01)" and "HG Jai Sachinandana Prabhu"
 * are one person; left unmerged they would appear as two followable artists.
 */
function canonicalPerformerName(raw: string): string {
  return raw
    .replace(/\s*\(\s*\d+\s*\)\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function sourceOf(url: string): RecordingSource {
  if (url.includes("audio.iskcondesiretree.com")) return "idt";
  if (/pub-[a-z0-9]+\.r2\.dev/.test(url)) return "r2";
  return "other";
}

const SANSKRIT_COMPOSERS = new Set(["Adi Sankaracarya", "Vyasadeva", "Rupa Goswami", "Sanatana Goswami", "Visvanatha Cakravarti Thakura"]);

function inferLanguage(composerName: string | null, bookName: string | null): SongLanguage {
  if (composerName && SANSKRIT_COMPOSERS.has(composerName)) return "sanskrit";
  if (composerName === "Salabega") return "odia";
  if (bookName || composerName) return "bengali";
  return "unknown";
}

/* -------------------------------------------------------------------------- */
/* Build                                                                       */
/* -------------------------------------------------------------------------- */

const str = (v: Literal | undefined): string => (typeof v === "string" ? v : "");
const arr = (v: Literal | undefined): Literal[] => (Array.isArray(v) ? v : []);
const obj = (v: Literal): Record<string, Literal> => (v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, Literal> : {});

interface Build {
  songs: Song[];
  books: Book[];
  performers: Map<string, Performer>;
  composers: Map<string, Composer>;
  slugs: Set<string>;
}

function addRecording(b: Build, songSlug: string, rawName: string, url: string, idx: number): Recording {
  const name = canonicalPerformerName(rawName) || "Unknown";
  const id = slugify(name);
  const existing = b.performers.get(id);
  if (existing) existing.recordingCount++;
  else b.performers.set(id, { id, name, recordingCount: 1, isGroup: GROUP_CREDITS.has(id), songCount: 0, topComposers: [], topBooks: [] });
  return {
    id: `${songSlug}--${id}--${idx}`,
    performerId: id,
    performerName: name,
    url,
    source: sourceOf(url),
    durationSec: null,
  };
}

function addComposer(b: Build, rawName: string): { id: string; name: string } | null {
  const name = rawName.trim();
  if (!name) return null;
  const id = slugify(name);
  const existing = b.composers.get(id);
  if (existing) existing.songCount++;
  else b.composers.set(id, { id, name, songCount: 1 });
  return { id, name };
}

/** "5. Prayers by Queen Kunti (SB 1.8.18-43)" is a place in a list, a title and a reference. Some are missing the closing bracket. */
function splitReference(name: string): { title: string; reference: string | null } {
  const m = /^(?:\d+\.\s*)?(.*?)\s*\((?=SB|BG|Compiled|The Truth)([^()]*(?:\([^()]*\))?[^()]*)\)?\s*$/.exec(name);
  return m ? { title: m[1]!.trim(), reference: m[2]!.trim() } : { title: name.replace(/^\d+\.\s*/, ""), reference: null };
}

/** The recorded songs in the order a borrowed recording should prefer them: the one with most voices first. */
function borrowRecordings(songs: Song[]): number {
  const words = (s: Song) => ({ slug: s.slug, text: s.verses.map((v) => v.text).join("\n") });
  const recorded = songs.filter((s) => s.hasAudio && s.kind === "song").sort((a, b) => b.recordings.length - a.recordings.length);
  const bySlug = new Map(recorded.map((s) => [s.slug, s]));
  const matches = matchByWords(songs.filter((s) => !s.hasAudio).map(words), recorded.map(words));
  for (const song of songs) {
    const twin = bySlug.get(matches.get(song.slug) ?? "");
    if (twin) Object.assign(song, { recordings: twin.recordings, hasAudio: true, recordedAs: twin.slug, theme: twin.theme });
  }
  return matches.size;
}

/** The source's lists, with each title found among its songs. A missing one stops the extract, since it means a name here is wrong. */
function buildCollections(songs: readonly Song[], scripture: readonly Collection[]): Collection[] {
  const byTitle = new Map(songs.filter((s) => s.origin === "standalone").map((s) => [slugify(s.title), s.slug]));
  const lists = LISTS.map((list): Collection => ({
    ...list,
    sections: list.sections.map(({ title, songs: entries }) => ({
      title,
      songs: entries.map(([name, label]) => {
        const slug = byTitle.get(slugify(name));
        if (!slug) throw new Error(`${list.name}: no song called "${name}"`);
        return label ? { slug, label } : { slug };
      }),
    })),
  }));
  return [...lists, ...scripture];
}

/** The other names each song is known by, for search: what the lists call it, and the source's own short name. */
function searchAliases(songs: readonly Song[], collections: readonly Collection[]): Map<string, string> {
  const names = new Map<string, Set<string>>();
  const add = (slug: string, name: string | null | undefined) => {
    if (name) (names.get(slug) ?? names.set(slug, new Set()).get(slug)!).add(name);
  };
  for (const song of songs) add(song.slug, song.altTitle);
  for (const list of collections) {
    for (const section of list.sections) {
      for (const { slug, label } of section.songs) {
        add(slug, label);
        // "Bhagavad Gita" finds the chapters of the Gita, whose own titles do not say it.
        if (list.sections.length > 1) add(slug, section.title);
      }
    }
  }
  return new Map([...names].map(([slug, set]) => [slug, [...set].join(" ")]));
}

function makeSong(
  b: Build,
  raw: Record<string, Literal>,
  origin: SongOrigin,
  book: Song["book"],
  kind: SongKind = "song",
): Song {
  // The source pads some titles with runs of spaces to mark a half-line. A browser shows one space anyway; a phone would show the gap.
  const name = str(raw.name).replace(/\s+/g, " ").trim() || "Untitled";
  const { title, reference } = origin === "scripture" ? splitReference(name) : { title: name, reference: null };
  const slug = uniqueSlug(slugify(title), b.slugs);
  const composer = raw.author ? addComposer(b, str(raw.author)) : null;
  const parsed = origin === "scripture" ? parseScriptureBody(str(raw.body)) : parseBody(str(raw.body), title);

  const recordings: Recording[] = [];
  if (typeof raw.link === "string") {
    // The Prabhupada region stores a bare URL string; the singer is implicit.
    recordings.push(addRecording(b, slug, "Srila Prabhupada", raw.link, 0));
  } else {
    arr(raw.link).forEach((l, i) => {
      const o = obj(l);
      const url = str(o.linkaddress);
      if (url) recordings.push(addRecording(b, slug, str(o.linkname), url, i));
    });
  }

  const theme = detectTheme(
    parsed.verses.map((v) => v.text).join("\n"),
    parsed.translation.map((t) => t.text).join("\n"),
  ).theme;

  return {
    id: slug,
    slug,
    title,
    altTitle: str(raw.vname).trim() || null,
    composerId: composer?.id ?? null,
    composerName: composer?.name ?? null,
    book,
    origin,
    kind,
    reference,
    recordedAs: null,
    language: origin === "scripture" ? "sanskrit" : inferLanguage(composer?.name ?? null, book?.bookName ?? null),
    verses: parsed.verses,
    translation: parsed.translation,
    glossary: parsed.glossary,
    recordings,
    hasAudio: recordings.length > 0,
    translationMissing: parsed.translationMissing,
    theme,
  };
}

async function main(): Promise<void> {
  const src = await getBundle();
  const b: Build = { songs: [], books: [], performers: new Map(), composers: new Map(), slugs: new Set() };

  // Region 1 — standalone songs: the only records with both a composer and multiple performers.
  const djRegion = obj(regionAt(src, "var dj={songs:", "{"));
  for (const raw of arr(djRegion.songs)) b.songs.push(makeSong(b, obj(raw), "standalone", null));

  // Region 2 — the collected songbooks: text only, no audio, no composer credit.
  const books = arr(regionAt(src, "fj=[{name:`Gitavali`", "["));
  for (const rawBook of books) {
    const bo = obj(rawBook);
    const bookName = str(bo.name);
    const bookId = slugify(bookName);
    const chapters: Book["chapters"] = [];
    arr(bo.chap).forEach((rawChap, ci) => {
      const co = obj(rawChap);
      const chapterName = str(co.name);
      const songSlugs: string[] = [];
      arr(co.song).forEach((rawSong, si) => {
        const song = makeSong(b, obj(rawSong), "book", {
          bookId,
          bookName,
          chapter: ci,
          chapterName,
          index: si,
        });
        b.songs.push(song);
        songSlugs.push(song.slug);
      });
      chapters.push({ name: chapterName, index: ci, songSlugs });
    });
    b.books.push({
      id: bookId,
      name: bookName,
      chapters,
      songCount: chapters.reduce((n, c) => n + c.songSlugs.length, 0),
    });
  }

  // Region 3 — Srila Prabhupada's own recordings, stored with a bare URL string.
  const pjRegion = obj(regionAt(src, "pj={songs:", "{"));
  for (const raw of arr(pjRegion.songs)) b.songs.push(makeSong(b, obj(raw), "prabhupada", null));

  // Region 4 — scripture: prayers by canto, then sets of slokas.
  const prayers: Collection = { id: "prayers", name: "Prayers", about: "Prayers of the great devotees, from Srimad Bhagavatam and the Bhagavad Gita.", sections: [] };
  const slokas: Collection = { id: "slokas", name: "Gita and slokas", about: "The Bhagavad Gita chapter by chapter, and verses to learn.", sections: [] };
  const hjRegion = obj(regionAt(src, "hj={chap:[", "{"));
  for (const rawChap of arr(hjRegion.chap)) {
    const co = obj(rawChap);
    const isPrayers = str(co.type) === "prayers";
    const made = arr(co.song).map((raw) => makeSong(b, obj(raw), "scripture", null, isPrayers ? "prayer" : "slokas"));
    b.songs.push(...made);
    (isPrayers ? prayers : slokas).sections.push({ title: str(co.name).replace(/\s*\(Compiled.*$/, "").trim(), songs: made.map((s) => ({ slug: s.slug })) });
  }
  // The Gita is what most people come to this list for.
  slokas.sections.sort((a, z) => Number(z.title.startsWith("Bhagavad Gita")) - Number(a.title.startsWith("Bhagavad Gita")));
  const collections = buildCollections(b.songs, [prayers, slokas]);

  // ---- write ----
  await rm(OUT, { recursive: true, force: true });
  await mkdir(join(OUT, "songs"), { recursive: true });

  // Who each singer actually sings. Counted from the songs themselves, so the profile on a
  // singer's page is true by construction rather than written by hand and drifting.
  const composerTally = new Map<string, Map<string, number>>();
  const bookTally = new Map<string, Map<string, number>>();
  const songTally = new Map<string, Set<string>>();
  for (const song of b.songs) {
    for (const id of new Set(song.recordings.map((r) => r.performerId))) {
      (songTally.get(id) ?? songTally.set(id, new Set()).get(id)!).add(song.slug);
      if (song.composerName) {
        const m = composerTally.get(id) ?? composerTally.set(id, new Map()).get(id)!;
        m.set(song.composerName, (m.get(song.composerName) ?? 0) + 1);
      }
      if (song.book?.bookName) {
        const m = bookTally.get(id) ?? bookTally.set(id, new Map()).get(id)!;
        m.set(song.book.bookName, (m.get(song.book.bookName) ?? 0) + 1);
      }
    }
  }
  const top = (m: Map<string, number> | undefined, n: number) =>
    [...(m?.entries() ?? [])]
      .sort((a, z) => z[1] - a[1] || a[0].localeCompare(z[0]))
      .slice(0, n)
      .map(([name, count]) => ({ name, count }));

  // A photograph may be taken down on request. Naming a missing file would show a broken picture and credit one that is not there; without it the apps show initials.
  const withExistingPhoto = <T extends { photoUrl?: string; photoCredit?: unknown }>(person: T): T =>
    person.photoUrl && !existsSync(join(PKG, person.photoUrl)) ? { ...person, photoUrl: undefined, photoCredit: undefined } : person;

  const performers = [...b.performers.values()]
    .map((p) => ({
      ...p,
      songCount: songTally.get(p.id)?.size ?? 0,
      topComposers: top(composerTally.get(p.id), 3),
      topBooks: top(bookTally.get(p.id), 2),
      ...withExistingPhoto(SINGER_BY_ID.get(p.id) ?? { id: p.id }),
    }))
    .sort((x, y) => y.recordingCount - x.recordingCount);
  // Merge the curated biographical notes. A composer with no note keeps an empty field rather
  // than an invented one.
  const composers = [...b.composers.values()]
    .map((c) => ({ ...c, ...(ACARYA_BY_ID.get(c.id) ? { ...withExistingPhoto(ACARYA_BY_ID.get(c.id)!), id: c.id, name: c.name, songCount: c.songCount } : {}) }))
    .sort((x, y) => y.songCount - x.songCount);

  // Reverse indexes, so a performer or composer page does not have to scan every song. Made before any recording is lent out, so a singer's page lists each song once.
  // Kept out of index.json: only 458 songs have audio, and adding performer ids to all 1,392
  // summaries would inflate the eagerly-loaded payload for a page most sessions never open.
  const byPerformer: Record<string, string[]> = {};
  const byComposer: Record<string, string[]> = {};
  for (const song of b.songs) {
    for (const id of new Set(song.recordings.map((r) => r.performerId))) {
      (byPerformer[id] ??= []).push(song.slug);
    }
    if (song.composerId) (byComposer[song.composerId] ??= []).push(song.slug);
  }
  const borrowed = borrowRecordings(b.songs);
  const aliases = searchAliases(b.songs, collections);

  await writeSongs(OUT, b.songs, aliases);
  // What the public app carries while the translations are not ours to hand out. pack-corpus.mjs lays it over the full corpus.
  await rm(LYRICS_ONLY_OUT, { recursive: true, force: true });
  await writeSongs(LYRICS_ONLY_OUT, b.songs.map(lyricsOnly), aliases);
  await writeFile(join(OUT, "collections.json"), JSON.stringify(collections), "utf8");
  await writeFile(join(OUT, "books.json"), JSON.stringify(b.books), "utf8");

  await writeFile(join(OUT, "by-performer.json"), JSON.stringify(byPerformer), "utf8");
  await writeFile(join(OUT, "by-composer.json"), JSON.stringify(byComposer), "utf8");
  await writeFile(join(OUT, "performers.json"), JSON.stringify(performers), "utf8");
  await writeFile(join(OUT, "composers.json"), JSON.stringify(composers), "utf8");

  // Painted song covers. The source images are committed in covers/ (one <slug>.jpg each, made from a reading of the song) because they cannot be regenerated byte for byte; data/ is rebuilt from scratch every run, so they are copied in here.
  // covers.json says which picture each song has, so an app asks for a cover only when it exists instead of probing for 404s. A song that borrows its recordings borrows the cover too.
  const coverSlugs = existsSync(COVERS)
    ? (await readdir(COVERS)).filter((f) => f.endsWith(".jpg")).map((f) => f.slice(0, -4)).filter((slug) => b.songs.some((s) => s.slug === slug)).sort()
    : [];
  const covered = new Set(coverSlugs);
  const coverOf = Object.fromEntries(b.songs.map((s) => [s.slug, covered.has(s.slug) ? s.slug : s.recordedAs]).filter(([, cover]) => cover && covered.has(cover)));
  await mkdir(join(OUT, "covers"), { recursive: true });
  await Promise.all(coverSlugs.map((slug) => copyFile(join(COVERS, `${slug}.jpg`), join(OUT, "covers", `${slug}.jpg`))));
  await writeFile(join(OUT, "covers.json"), JSON.stringify(coverOf), "utf8");
  // Made by scripts/cover-colors.py and committed, because picking a colour needs an image library.
  await copyFile(join(COVERS, "colors.json"), join(OUT, "cover-colors.json"));

  for (const folder of SHARED_IMAGES) {
    const images = (await readdir(join(PKG, folder))).filter((f) => f.endsWith(".jpg"));
    await mkdir(join(OUT, folder), { recursive: true });
    await Promise.all(images.map((f) => copyFile(join(PKG, folder, f), join(OUT, folder, f))));
  }

  // ---- report ----
  const byOrigin = (o: SongOrigin) => b.songs.filter((s) => s.origin === o).length;
  const recordings = b.songs.reduce((n, s) => n + (s.recordedAs ? 0 : s.recordings.length), 0);
  const noTranslation = b.songs.filter((s) => s.translationMissing).length;
  const mismatched = b.songs.filter((s) => s.translation.length > 0 && s.translation.length !== s.verses.length).length;
  const noVerses = b.songs.filter((s) => s.verses.length === 0).length;

  console.log(`
songs            ${b.songs.length}  (standalone ${byOrigin("standalone")}, book ${byOrigin("book")}, prabhupada ${byOrigin("prabhupada")}, scripture ${byOrigin("scripture")})
borrowed         ${borrowed} texts play the recordings of the same song
books            ${b.books.length}  (${b.books.reduce((n, x) => n + x.chapters.length, 0)} chapters)
recordings       ${recordings}
performers       ${performers.length}
composers        ${composers.length} (${composers.filter((c) => c.summary).length} with notes)
no translation   ${noTranslation}
count mismatch   ${mismatched}
no verses        ${noVerses}
covers           ${coverSlugs.length}
themes           ${Object.entries(b.songs.reduce<Record<string, number>>((acc, s) => { acc[s.theme] = (acc[s.theme] ?? 0) + 1; return acc; }, {})).sort((a, z) => z[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ")}
written to       ${OUT}`);

  const { statSync } = await import("node:fs");
  const kb = (f: string) => Math.round(statSync(join(OUT, f)).size / 1024);
  console.log(`payloads         index.json ${kb("index.json")}kB, search.json ${kb("search.json")}kB, search-fulltext.json ${kb("search-fulltext.json")}kB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
