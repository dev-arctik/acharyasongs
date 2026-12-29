// packages/core/src/home.test.ts
// Which shelves and shuffles the home page offers, and to whom: nothing is promised that the listener has not earned or that has nothing behind it.

import { describe, expect, it } from "vitest";

import { homePage, sampleForDay, type HomeInput } from "./home.js";
import { performer, songSummary } from "./test-fixtures.js";
import { emptyPrefs, type Book, type Composer } from "./types.js";

const songs = Array.from({ length: 30 }, (_, i) =>
  songSummary({ slug: `s${i}`, title: `${i}. Song ${i}`, hasAudio: true, recordingCount: 2, theme: i < 10 ? "dawn" : "lamp" }),
);
const base: HomeInput = {
  songs,
  performers: [performer({ id: "p", name: "Singer P", recordingCount: 9 })],
  composers: [{ id: "c", name: "Acarya C", songCount: 3 }] as Composer[],
  books: [{ id: "b", name: "Book B", songCount: 1, chapters: [] }, { id: "empty", name: "Empty", songCount: 0, chapters: [] }] as Book[],
  songSlugsByPerformer: { p: ["s1", "s2", "s3"] },
  prefs: emptyPrefs(),
  state: { likedSongSlugs: [], recentSongSlugs: [] },
  now: new Date(2026, 0, 5, 6),
};
const titles = (input: HomeInput) => homePage(input).shelves.map((s) => s.title);

describe("homePage", () => {
  it("offers a newcomer places to start, and no shelf about habits they do not have", () => {
    expect(titles(base)).toEqual(["Explore by mood", "Songs to listen to", "The acaryas who wrote them", "Voices to follow", "Songbooks"]);
  });

  it("leads with recent, then why, then saved", () => {
    const known = { ...base, prefs: { ...emptyPrefs(), listenScores: { p: 5 } }, state: { likedSongSlugs: ["s4"], recentSongSlugs: ["s1", "gone"] } };
    expect(titles(known).slice(0, 3)).toEqual(["Jump back in", "Because you listen to Singer P", "Saved songs"]);
    expect(homePage(known).shelves[0]!.tiles.map((t) => t.id)).toEqual(["s1"]);
    expect(homePage(known).shelves[1]!.tiles.map((t) => t.id)).toEqual(["s2", "s3"]);
  });

  it("leaves out the 'because' shelf until the singer's name is known", () => {
    const early = { ...base, performers: [], prefs: { ...emptyPrefs(), listenScores: { p: 5 } } };
    expect(titles(early).some((t) => t.startsWith("Because"))).toBe(false);
  });

  it("greets by the hour and offers what suits it", () => {
    const morning = homePage(base);
    expect(morning.greeting).toBe("Good morning");
    expect(morning.shuffles.map((s) => s.text)).toEqual(["Shuffle", "This morning · Dawn"]);
    expect(homePage({ ...base, now: new Date(2026, 0, 5, 18) }).shuffles.at(-1)!.text).toBe("This evening · Arati");
  });

  it("offers 'Your singers' only once one is favoured", () => {
    const following = homePage({ ...base, prefs: { ...emptyPrefs(), followedPerformerIds: ["p"] } });
    expect(following.shuffles.map((s) => s.text)).toContain("Your singers");
    expect(following.shuffles[1]!.songs.map((s) => s.slug)).toEqual(["s1", "s2", "s3"]);
  });

  it("leaves out songbooks that have no songs", () => {
    expect(homePage(base).shelves.at(-1)!.tiles.map((t) => t.id)).toEqual(["b"]);
  });

  it("drops the songbook number from titles", () => {
    expect(homePage(base).shelves[1]!.tiles.every((t) => t.title.startsWith("Song "))).toBe(true);
  });
});

describe("sampleForDay", () => {
  const items = Array.from({ length: 100 }, (_, i) => i);
  it("is the same all day and moves on the next", () => {
    expect(sampleForDay(items, 5, 3)).toEqual(sampleForDay(items, 5, 3));
    expect(sampleForDay(items, 5, 4)).not.toEqual(sampleForDay(items, 5, 3));
  });
  it("never repeats an item", () => {
    expect(new Set(sampleForDay(items, 12, 31)).size).toBe(12);
  });
  it("gives everything when there is little", () => {
    expect(sampleForDay([1, 2], 5, 9)).toEqual([1, 2]);
  });
});
