// packages/core/src/home.test.ts
// Which shelves and shuffles the home page offers, and to whom: nothing is promised that the listener has not earned or that has nothing behind it.

import { describe, expect, it } from "vitest";

import { homePage, sampleForDay, type HomeInput } from "./home.js";
import { emptyListenerState } from "./persisted.js";
import { performer, songSummary } from "./test-fixtures.js";
import { emptyPrefs, type Composer } from "./types.js";

const songs = Array.from({ length: 30 }, (_, i) =>
  songSummary({ slug: `s${i}`, title: `${i}. Song ${i}`, hasAudio: true, recordingCount: 2, theme: i < 10 ? "dawn" : "lamp" }),
);
const base: HomeInput = {
  songs,
  collections: [],
  performers: [performer({ id: "p", name: "Singer P", recordingCount: 9 })],
  composers: [{ id: "c", name: "Acarya C", songCount: 3 }] as Composer[],
  songSlugsByPerformer: { p: ["s1", "s2", "s3"] },
  prefs: emptyPrefs(),
  state: emptyListenerState(),
  now: new Date(2026, 0, 5, 6),
};
const titles = (input: HomeInput) => homePage(input).shelves.map((s) => s.title);

describe("homePage", () => {
  it("offers a newcomer places to start, and no shelf about habits they do not have", () => {
    expect(titles(base)).toEqual(["Songs to listen to", "The acaryas who wrote them", "Voices to follow"]);
  });

  it("gives the temple songs a shelf under their everyday names, without the ones nobody has recorded", () => {
    const list = { id: "temple-songs", name: "Temple songs", about: "", sections: [{ title: "", songs: [{ slug: "s1", label: "Mangal Arati" }, { slug: "silent" }] }] };
    const shelf = homePage({ ...base, songs: [...songs, songSummary({ slug: "silent" })], collections: [list] }).shelves.find((x) => x.title === "Temple songs")!;
    expect(shelf.more).toBe("/collections/temple-songs");
    expect(shelf.tiles.map((t) => t.title)).toEqual(["Mangal Arati"]);
  });

  it("never offers a prayer among the songs it picks itself", () => {
    const withPrayer = homePage({ ...base, songs: [songSummary({ slug: "kunti", kind: "prayer", hasAudio: true })] });
    expect(withPrayer.shuffles[0]!.songs).toEqual([]);
    expect(withPrayer.shelves.map((x) => x.title)).not.toContain("Songs to listen to");
  });

  it("leads with recent, then why, then saved", () => {
    const known = { ...base, prefs: { ...emptyPrefs(), listenScores: { p: 5 } }, state: { ...emptyListenerState(), likedSongSlugs: ["s4"], recentSongSlugs: ["s1", "gone"] } };
    expect(titles(known).slice(0, 3)).toEqual(["Jump back in", "Because you listen to Singer P", "Saved songs"]);
    expect(homePage(known).shelves[0]!.tiles.map((t) => t.id)).toEqual(["s1"]);
    expect(homePage(known).shelves[1]!.tiles.map((t) => t.id)).toEqual(["s2", "s3"]);
  });

  it("leaves out the 'because' shelf until the singer's name is known", () => {
    const early = { ...base, performers: [], prefs: { ...emptyPrefs(), listenScores: { p: 5 } } };
    expect(titles(early).some((t) => t.startsWith("Because"))).toBe(false);
  });

  it("greets by the hour", () => {
    expect(homePage(base).greeting).toBe("Good morning");
    expect(homePage({ ...base, now: new Date(2026, 0, 5, 18) }).greeting).toBe("Good evening");
  });

  it("leads the shortcuts with what the listener made and chose, each once", () => {
    const list = { id: "l", name: "Morning", songSlugs: ["s1"], createdAt: "2026-01-01", updatedAt: "2026-01-01" };
    const state = { ...emptyListenerState(), likedSongSlugs: ["s4"], recentSongSlugs: ["s1"], playlists: [list], followedPerformerIds: ["p"] };
    expect(homePage({ ...base, state }).shortcuts.map((s) => s.to)).toEqual(["/saved", "/playlists/l", "/performers/p", "/songs/s1"]);
  });

  it("gives a newcomer singers to start with", () => {
    expect(homePage(base).shortcuts.map((s) => s.to)).toEqual(["/performers/p"]);
  });

  it("offers 'Your singers' only once one is favoured", () => {
    const following = homePage({ ...base, prefs: { ...emptyPrefs(), followedPerformerIds: ["p"] } });
    expect(following.shuffles.map((s) => s.text)).toContain("Your singers");
    expect(following.shuffles[1]!.songs.map((s) => s.slug)).toEqual(["s1", "s2", "s3"]);
  });

  it("drops the songbook number from titles", () => {
    expect(homePage(base).shelves[0]!.tiles.every((t) => t.title.startsWith("Song "))).toBe(true);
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
