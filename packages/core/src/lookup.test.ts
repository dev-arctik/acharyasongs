// packages/core/src/lookup.test.ts
// The joins behind the library and the people pages: order kept, missing rows dropped, and "empty" decided by the listener's choices alone.

import { describe, expect, it } from "vitest";

import { hasEmptyLibrary, indexById, indexBySlug, libraryRows, pickRows } from "./lookup.js";
import { performer, songSummary } from "./test-fixtures.js";
import type { Composer } from "./types.js";

const songs = indexBySlug([songSummary({ slug: "a" }), songSummary({ slug: "b" }), songSummary({ slug: "c" })]);
const nothing = { likedSongSlugs: [], followedPerformerIds: [], followedComposerIds: [] };

describe("pickRows", () => {
  it("keeps the order of the keys, not of the rows", () => {
    expect(pickRows(["c", "a"], songs).map((s) => s.slug)).toEqual(["c", "a"]);
  });

  it("drops a key whose row is gone", () => {
    expect(pickRows(["a", "removed"], songs).map((s) => s.slug)).toEqual(["a"]);
  });
});

describe("libraryRows", () => {
  const performers = [
    performer({ id: "few", name: "Few", recordingCount: 2 }),
    performer({ id: "many", name: "Many", recordingCount: 90 }),
    performer({ id: "other", name: "Other", recordingCount: 50 }),
  ];
  const composers = [{ id: "x", name: "X", songCount: 1 }, { id: "y", name: "Y", songCount: 2 }] as Composer[];

  it("lists only what was chosen, people in their index order", () => {
    const rows = libraryRows({ likedSongSlugs: ["b", "a"], followedPerformerIds: ["few", "many"], followedComposerIds: ["y"] }, songs, performers, composers);
    expect(rows.saved.map((s) => s.slug)).toEqual(["b", "a"]);
    expect(rows.performers.map((p) => p.id)).toEqual(["many", "few"]);
    expect(rows.composers.map((c) => c.id)).toEqual(["y"]);
  });
});

describe("hasEmptyLibrary", () => {
  it("is true only when nothing was chosen", () => {
    expect(hasEmptyLibrary(nothing)).toBe(true);
    expect(hasEmptyLibrary({ ...nothing, followedComposerIds: ["y"] })).toBe(false);
  });

  it("does not depend on whether the saved song still exists", () => {
    expect(hasEmptyLibrary({ ...nothing, likedSongSlugs: ["removed"] })).toBe(false);
  });
});

describe("indexById", () => {
  it("finds a row by its id", () => {
    expect(indexById([performer({ id: "p", name: "P" })]).get("p")?.name).toBe("P");
  });
});
