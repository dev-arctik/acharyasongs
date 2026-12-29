// packages/core/src/collections.test.ts
// The ready-made lists joined to their songs, and what may be played unasked.

import { describe, expect, it } from "vitest";

import { collectionSections, collectionSongs, isMixable, songCredit } from "./collections.js";
import { indexBySlug } from "./lookup.js";
import { songSummary } from "./test-fixtures.js";
import type { Collection } from "./types.js";

const bySlug = indexBySlug([songSummary({ slug: "samsara", title: "Samsara Davanala" }), songSummary({ slug: "guru", title: "Sri Guru Carana Padma" })]);
const list: Collection = {
  id: "temple-songs",
  name: "Temple songs",
  about: "",
  sections: [
    { title: "Morning", songs: [{ slug: "samsara", label: "Mangal Arati" }, { slug: "gone" }, { slug: "guru" }] },
    { title: "Nothing left", songs: [{ slug: "gone" }] },
  ],
};

describe("collectionSections", () => {
  it("uses the everyday name where there is one, and drops missing songs and empty headings", () => {
    expect(collectionSections(list, bySlug).map((s) => [s.title, s.songs.map((x) => x.title)])).toEqual([["Morning", ["Mangal Arati", "Sri Guru Carana Padma"]]]);
    expect(collectionSongs(list, bySlug).map((s) => s.slug)).toEqual(["samsara", "guru"]);
  });
});

describe("isMixable", () => {
  it("leaves out prayers, borrowed recordings and songs with nothing to hear", () => {
    const mixable = (over: object) => isMixable(songSummary({ slug: "a", hasAudio: true, ...over }));
    expect(mixable({})).toBe(true);
    expect(mixable({ kind: "prayer" })).toBe(false);
    expect(mixable({ recordedAs: "b" })).toBe(false);
    expect(mixable({ hasAudio: false })).toBe(false);
  });
});

describe("songCredit", () => {
  it("names the acarya, then the place in scripture, then the book", () => {
    expect(songCredit(songSummary({ slug: "a", composerName: "Narottama", bookName: "Prarthana" }))).toBe("Narottama");
    expect(songCredit(songSummary({ slug: "a", reference: "SB 1.8.18-43" }))).toBe("SB 1.8.18-43");
    expect(songCredit(songSummary({ slug: "a" }))).toBeNull();
  });
});
