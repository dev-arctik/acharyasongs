// packages/core/src/search.test.ts
// The one thing search must never get wrong: nobody types diacritics. If folding is applied
// to only one side, search silently misses almost everything and looks like bad ranking.

import { describe, expect, it } from "vitest";

import {
  buildFullTextIndex, buildMetadataIndex, groupResults, loadFullTextIndex, loadMetadataIndex, matchingTokens, searchFullTextSummaries,
  searchSongSummaries, searchSongs,
} from "./search.js";
import { songSummary } from "./test-fixtures.js";
import type { SongSummary } from "./types.js";

const song = (slug: string, title: string, composerName: string | null, incipit = ""): SongSummary =>
  songSummary({ slug, title, composerName, incipit, hasAudio: true, recordingCount: 1 });

const corpus: SongSummary[] = [
  song("doyal-nitai-caitanya", "Doyāl Nitāi Caitanya", "Bhaktivinoda Ṭhākura", "doyāl nitāi caitanya bole"),
  song("hari-haraye-namah", "Hari Haraye Namaḥ", "Narottama Dāsa Ṭhākura", "hari haraye namaḥ kṛṣṇa"),
  song("jaya-radha-madhava", "Jaya Rādhā Mādhava", "Bhaktivinoda Ṭhākura", "jaya rādhā-mādhava kuñja-bihārī"),
];

const index = buildMetadataIndex(corpus);
const bySlug = new Map(corpus.map((s) => [s.slug, s]));

describe("groupResults", () => {
  const hit = (slug: string, over: Partial<SongSummary> = {}) => songSummary({ slug, hasAudio: true, ...over });

  it("puts what plays first, prayers apart, and songs with no recording last", () => {
    const { songs, prayers, lyricsOnly } = groupResults([hit("silent", { hasAudio: false }), hit("unheard", { kind: "prayer", hasAudio: false }), hit("sung"), hit("kunti", { kind: "prayer" })]);
    expect(songs.map((s) => s.slug)).toEqual(["sung"]);
    expect(prayers.map((s) => s.slug)).toEqual(["kunti", "unheard"]);
    expect(lyricsOnly.map((s) => s.slug)).toEqual(["silent"]);
  });

  it("shows a songbook's copy only when the song itself was not found", () => {
    const copy = hit("copy", { recordedAs: "sung" });
    expect(groupResults([copy, hit("sung")]).songs.map((s) => s.slug)).toEqual(["sung"]);
    expect(groupResults([copy]).songs.map((s) => s.slug)).toEqual(["copy"]);
  });
});

describe("searchSongs", () => {
  it("finds a song by the name devotees use for it", () => {
    const named = buildMetadataIndex([{ ...song("samsara", "Samsara Davanala", null), aliases: "Mangal Arati" }]);
    expect(searchSongs(named, "mangal arati").map((h) => h.slug)).toEqual(["samsara"]);
  });

  it("finds a diacritic title from an undiacritised query", () => {
    expect(searchSongs(index, "doyal nitai").map((h) => h.slug)).toContain("doyal-nitai-caitanya");
  });

  it("finds krsna typed without diacritics", () => {
    expect(searchSongs(index, "krsna").map((h) => h.slug)).toContain("hari-haraye-namah");
  });

  it("matches when the query carries diacritics and the corpus is folded", () => {
    expect(searchSongs(index, "rādhā").map((h) => h.slug)).toContain("jaya-radha-madhava");
  });

  it("ranks a title match above a mere mention in the incipit", () => {
    const hits = searchSongs(index, "radha madhava");
    expect(hits[0]!.slug).toBe("jaya-radha-madhava");
  });

  it("joins hits against the song index so rows render without storing duplicates", () => {
    const hits = searchSongSummaries(index, "nitai", bySlug);
    expect(hits[0]!.title).toBe("Doyāl Nitāi Caitanya");
    expect(hits[0]!.score).toBeGreaterThan(0);
  });

  it("finds songs by composer", () => {
    const hits = searchSongs(index, "bhaktivinoda");
    expect(hits.map((h) => h.slug).sort()).toEqual(["doyal-nitai-caitanya", "jaya-radha-madhava"]);
  });

  it("returns nothing for an empty query rather than everything", () => {
    expect(searchSongs(index, "   ")).toEqual([]);
  });

  it("survives a serialize/rehydrate round trip", () => {
    const revived = loadMetadataIndex(JSON.parse(JSON.stringify(index)));
    expect(searchSongs(revived, "nitai").map((h) => h.slug)).toContain("doyal-nitai-caitanya");
  });
});

describe("searchFullTextSummaries (B20)", () => {
  const texts = corpus.map((s) => ({ id: s.id, slug: s.slug, title: s.title, verses: s.incipit, translation: "" }));
  texts[0] = { ...texts[0]!, translation: "the dog of Kali is made to dance" };
  // Shares only "of" with the phrase, so an any-word search would wrongly return it.
  texts[1] = { ...texts[1]!, translation: "the mercy of Gaura" };
  const fullText = loadFullTextIndex(JSON.parse(JSON.stringify(buildFullTextIndex(texts))));

  it("finds a phrase that only appears inside the text, joined to its summary row", () => {
    const hits = searchFullTextSummaries(fullText, "dog of kali", bySlug);
    expect(hits[0]!.slug).toBe(corpus[0]!.slug);
    expect(hits[0]!.title).toBe(corpus[0]!.title);
  });

  it("requires every word of a phrase, not any one of them", () => {
    expect(searchFullTextSummaries(fullText, "dog of kali", bySlug)).toHaveLength(1);
  });

  it("leaves out songs the title search already showed", () => {
    expect(searchFullTextSummaries(fullText, "dog of kali", bySlug, new Set([corpus[0]!.slug])).map((h) => h.slug)).not.toContain(corpus[0]!.slug);
  });
});

describe("matchingTokens", () => {
  it("returns whole original tokens, diacritics intact", () => {
    const tokens = matchingTokens("doyāl nitāi caitanya", "nitai");
    expect([...tokens]).toEqual(["nitāi"]);
  });

  it("never returns a fragment that would split a letter from its combining mark", () => {
    for (const token of matchingTokens("kṛṣṇa caitanya", "krsna")) {
      expect("kṛṣṇa caitanya").toContain(token);
    }
  });

  it("matches nothing for an empty query", () => {
    expect(matchingTokens("anything", "  ").size).toBe(0);
  });
});
