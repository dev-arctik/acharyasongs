// packages/core/src/persisted.test.ts
// Stored state comes back from the device untrusted. These cover the shapes that blanked the whole app (B3): valid JSON with the wrong types.

import { describe, expect, it } from "vitest";

import { DEFAULT_READER_PREFS, emptyListenerState, sanitizeListenerState, sanitizeReaderPrefs } from "./persisted.js";

describe("sanitizeListenerState", () => {
  it("returns empty state for anything that is not an object", () => {
    for (const raw of [null, undefined, "x", 3, [], true]) {
      expect(sanitizeListenerState(raw)).toEqual(emptyListenerState());
    }
  });

  it("resets only the fields with the wrong type", () => {
    const s = sanitizeListenerState({ followedPerformerIds: null, likedSongSlugs: "x", followedComposerIds: ["bhaktivinoda-thakura"] });
    expect(s.followedPerformerIds).toEqual([]);
    expect(s.likedSongSlugs).toEqual([]);
    expect(s.followedComposerIds).toEqual(["bhaktivinoda-thakura"]);
  });

  it("drops non-string entries from id lists", () => {
    expect(sanitizeListenerState({ recentSongSlugs: ["a", 2, null, "b"] }).recentSongSlugs).toEqual(["a", "b"]);
  });

  it("turns legacy play counts into a capped starting taste, keeping only finite positive counts", () => {
    const s = sanitizeListenerState({ playCounts: { a: 2, b: "3", c: -1, d: Number.NaN, e: 500 } }, 1000);
    expect(s.taste.performers).toEqual({ a: { score: 2, at: 1000 }, e: { score: 10, at: 1000 } });
    expect(s).not.toHaveProperty("playCounts");
  });

  it("keeps a stored taste field by field and ignores legacy counts once taste exists", () => {
    const s = sanitizeListenerState({
      playCounts: { a: 9 },
      taste: { performers: { p: { score: 3, at: 5 }, q: { score: "x", at: 5 } }, songVoices: { song: { p: { score: -1, at: 5 } }, bad: "no" } },
    });
    expect(s.taste.performers).toEqual({ p: { score: 3, at: 5 } });
    expect(s.taste.songVoices).toEqual({ song: { p: { score: -1, at: 5 } } });
    // Stored before singer-level skips existed: starts empty rather than failing.
    expect(s.taste.performerSkips).toEqual({});
  });

  it("keeps stored singer-level skips", () => {
    const s = sanitizeListenerState({ taste: { performers: {}, performerSkips: { p: { score: 2, at: 5 } }, songVoices: {} } });
    expect(s.taste.performerSkips).toEqual({ p: { score: 2, at: 5 } });
  });

  it("keeps saved songs' performer lists and ignores the legacy counter", () => {
    const s = sanitizeListenerState({ likedSongPerformers: { a: ["p", 3], b: "q" }, playlistPerformerCounts: { p: 14 } });
    expect(s.likedSongPerformers).toEqual({ a: ["p"] });
    expect(s).not.toHaveProperty("playlistPerformerCounts");
  });

  it("drops malformed playlists and repairs partial ones", () => {
    const s = sanitizeListenerState({ playlists: [{ id: "p", name: "Morning", songSlugs: "nope" }, { name: "no id" }, 4] });
    expect(s.playlists).toEqual([{ id: "p", name: "Morning", songSlugs: [], createdAt: "", updatedAt: "" }]);
  });
});

describe("sanitizeReaderPrefs", () => {
  it("falls back per field to the defaults", () => {
    expect(sanitizeReaderPrefs({ textSize: "huge", showTranslation: false, theme: 7 })).toEqual({
      ...DEFAULT_READER_PREFS,
      showTranslation: false,
    });
  });

  it("keeps valid values", () => {
    const prefs = { textSize: "xl", showTranslation: false, showGlossary: true, theme: "day" };
    expect(sanitizeReaderPrefs(prefs)).toEqual(prefs);
  });

  it("returns the defaults for a non-object", () => {
    expect(sanitizeReaderPrefs("day")).toEqual(DEFAULT_READER_PREFS);
  });
});
