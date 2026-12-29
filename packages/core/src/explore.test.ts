// packages/core/src/explore.test.ts
// Locks down the home page's ways in: which moods are offered, what suits the hour, quick-shuffle draws and the "because you listen to" shelf.

import { describe, expect, it } from "vitest";

import { MOODS, becauseYouListen, dayPart, drawShuffle, favouredSingersSongs, moodFor, moodsForDayPart, moodsWithCounts, songsInMood } from "./explore.js";
import { songSummary } from "./test-fixtures.js";
import { emptyPrefs } from "./types.js";

const many = (theme: "kirtan" | "dawn", n: number, audio = true) =>
  Array.from({ length: n }, (_, i) => songSummary({ slug: `${theme}-${i}`, theme, hasAudio: audio }));

describe("moods", () => {
  it("offers only moods with enough playable songs, in browse order", () => {
    const songs = [...many("dawn", 6), ...many("kirtan", 7), ...many("kirtan", 3, false).map((s) => ({ ...s, slug: `${s.slug}-silent` }))];
    expect(moodsWithCounts(songs).map((m) => [m.mood.theme, m.count])).toEqual([["kirtan", 7], ["dawn", 6]]);
  });

  it("never offers the catch-all theme as a mood", () => {
    expect(MOODS.some((m) => m.theme === "default")).toBe(false);
    expect(moodFor("default")).toBeNull();
  });

  it("lists a mood's playable songs only", () => {
    const songs = [songSummary({ slug: "a", theme: "dawn", hasAudio: true }), songSummary({ slug: "b", theme: "dawn" })];
    expect(songsInMood(songs, "dawn").map((s) => s.slug)).toEqual(["a"]);
  });
});

describe("dayPart", () => {
  it("follows the temple day", () => {
    expect([4, 10, 11, 16, 17, 20, 21, 3].map(dayPart)).toEqual(["morning", "morning", "day", "day", "evening", "evening", "night", "night"]);
  });

  it("leads mornings with dawn songs and evenings with arati", () => {
    expect(moodsForDayPart("morning")[0]).toBe("dawn");
    expect(moodsForDayPart("evening")[0]).toBe("lamp");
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
