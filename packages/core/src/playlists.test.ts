// packages/core/src/playlists.test.ts
// The rules of the listener's own playlists: naming, no song twice, and edits that touch only the playlist they name.

import { describe, expect, it } from "vitest";

import { addToPlaylist, createPlaylist, deletePlaylist, playlistName, PLAYLIST_NAME_MAX, recentPlaylists, removeFromPlaylist, renamePlaylist } from "./playlists.js";

const day = (n: number) => new Date(Date.UTC(2026, 0, n));
const two = createPlaylist(createPlaylist([], { id: "a", name: "Morning", now: day(1) }), { id: "b", name: "Travel", songSlugs: ["x", "x", "y"], now: day(2) });

describe("playlists", () => {
  it("puts the newest first and never holds a song twice", () => {
    expect(two.map((p) => p.id)).toEqual(["b", "a"]);
    expect(two[0]!.songSlugs).toEqual(["x", "y"]);
  });

  it("names a blank one, without repeating a name in use", () => {
    expect(playlistName("  ", [])).toBe("My playlist 1");
    const taken = createPlaylist([], { id: "z", name: "My playlist 2", now: day(1) });
    expect(playlistName("", taken)).toBe("My playlist 3");
    expect(playlistName("  Ekadasi   songs ", [])).toBe("Ekadasi songs");
    expect(playlistName("a".repeat(200), [])).toHaveLength(PLAYLIST_NAME_MAX);
  });

  it("adds and removes in the named playlist only", () => {
    const added = addToPlaylist(two, "a", "x", day(3));
    expect(added.find((p) => p.id === "a")!.songSlugs).toEqual(["x"]);
    expect(added.find((p) => p.id === "b")).toBe(two[0]);
    expect(removeFromPlaylist(added, "a", "x", day(4)).find((p) => p.id === "a")!.songSlugs).toEqual([]);
  });

  it("does not count an edit that changes nothing", () => {
    expect(addToPlaylist(two, "b", "x", day(9))[0]).toBe(two[0]);
    expect(removeFromPlaylist(two, "b", "gone", day(9))[0]).toBe(two[0]);
    expect(renamePlaylist(two, "b", "   ", day(9))[0]).toBe(two[0]);
    expect(renamePlaylist(two, "b", "Travel", day(9))[0]).toBe(two[0]);
  });

  it("renames, deletes, and lists by latest change", () => {
    const renamed = renamePlaylist(two, "a", "Before dawn", day(5));
    expect(recentPlaylists(renamed).map((p) => p.name)).toEqual(["Before dawn", "Travel"]);
    expect(deletePlaylist(renamed, "a").map((p) => p.id)).toEqual(["b"]);
  });
});
