// packages/core/src/explore.test.ts
// Locks down the home page's ways in: the part of the day, shuffle draws and the "because you listen to" shelf.

import { describe, expect, it } from "vitest";

import { becauseYouListen, dayPart, drawShuffle, favouredSingersSongs, shuffleCollection } from "./explore.js";
import { songSummary } from "./test-fixtures.js";
import { emptyPrefs } from "./types.js";

describe("dayPart", () => {
  it("follows the temple day", () => {
    expect([4, 10, 11, 16, 17, 20, 21, 3].map(dayPart)).toEqual(["morning", "morning", "day", "day", "evening", "evening", "night", "night"]);
  });
});

describe("drawShuffle", () => {
  it("returns distinct songs, no more than asked or available", () => {
    const slugs = ["a", "b", "c"];
    let i = 0;
    const cycle = () => [0.1, 0.5, 0.9][i++ % 3]!;
    const drawn = drawShuffle(slugs, {}, emptyPrefs(), 25, cycle);
    expect(new Set(drawn).size).toBe(drawn.length);
    expect(drawn.length).toBeLessThanOrEqual(3);
  });

  it("gives up on a pool that keeps repeating instead of looping for ever", () => {
    expect(drawShuffle(["a", "b"], {}, emptyPrefs(), 25, () => 0)).toEqual(["a"]);
  });
});

describe("shuffleCollection", () => {
  const slugs = Array.from({ length: 60 }, (_, i) => `s${i}`);
  it("plays every song once, starting with the one tapped", () => {
    const order = shuffleCollection(slugs, {}, emptyPrefs(), "s7");
    expect(order[0]).toBe("s7");
    expect([...order].sort()).toEqual([...slugs].sort());
  });
  it("starts somewhere of its own when nothing was tapped", () => {
    expect(shuffleCollection(slugs, {}, emptyPrefs())).toHaveLength(60);
  });
});

describe("favouredSingersSongs", () => {
  it("collects the playable songs of followed and most-listened singers", () => {
    const songs = [songSummary({ slug: "a", hasAudio: true }), songSummary({ slug: "b", hasAudio: true }), songSummary({ slug: "c", hasAudio: true })];
    const prefs = { ...emptyPrefs(), followedPerformerIds: ["p"], listenScores: { q: 5 } };
    expect(favouredSingersSongs(songs, { p: ["a"], q: ["c"] }, prefs).map((s) => s.slug)).toEqual(["a", "c"]);
  });
});

describe("becauseYouListen", () => {
  const songs = ["a", "b", "c"].map((slug) => songSummary({ slug, hasAudio: true }));

  it("offers the most-listened singer's songs the listener has not played lately", () => {
    const prefs = { ...emptyPrefs(), listenScores: { p: 4, q: 3 } };
    expect(becauseYouListen(songs, { p: ["a", "b"], q: ["c"] }, prefs, ["a"])).toEqual({ performerId: "p", songs: [songs[1]] });
  });

  it("says nothing on thin evidence", () => {
    expect(becauseYouListen(songs, { p: ["a"] }, { ...emptyPrefs(), listenScores: { p: 1 } }, [])).toBeNull();
  });

  it("says nothing when every song of theirs was played lately", () => {
    expect(becauseYouListen(songs, { p: ["a"] }, { ...emptyPrefs(), listenScores: { p: 4 } }, ["a"])).toBeNull();
  });
});
