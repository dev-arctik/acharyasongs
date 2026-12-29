// packages/core/src/playlists.ts
// The listener's own playlists as plain list edits, so the web and the phone keep the same rules. A playlist holds songs, not recordings: which voice sings each one still follows the listener's taste.

import type { Playlist } from "./types.js";

/** Long enough for any real name, short enough to stay on two lines at the top of its page. */
export const PLAYLIST_NAME_MAX = 60;

/** A blank name becomes "My playlist 3", so making one never stops to ask for a better idea. */
export function playlistName(typed: string, existing: readonly Playlist[]): string {
  const name = typed.replace(/\s+/g, " ").trim().slice(0, PLAYLIST_NAME_MAX);
  if (name) return name;
  const taken = new Set(existing.map((p) => p.name));
  let n = existing.length + 1;
  while (taken.has(`My playlist ${n}`)) n++;
  return `My playlist ${n}`;
}

interface NewPlaylist {
  id: string;
  name: string;
  songSlugs?: readonly string[];
  now: Date;
}

/** The newest leads, because it is the one about to be filled. */
export function createPlaylist(list: readonly Playlist[], { id, name, songSlugs = [], now }: NewPlaylist): Playlist[] {
  const at = now.toISOString();
  return [{ id, name: playlistName(name, list), songSlugs: [...new Set(songSlugs)], createdAt: at, updatedAt: at }, ...list];
}

/** Only a real change is stamped, so opening and closing the rename box does not reorder anything. */
function edit(list: readonly Playlist[], id: string, now: Date, change: (p: Playlist) => Partial<Playlist> | null): Playlist[] {
  return list.map((p) => {
    const changed = p.id === id ? change(p) : null;
    return changed ? { ...p, ...changed, updatedAt: now.toISOString() } : p;
  });
}

export function renamePlaylist(list: readonly Playlist[], id: string, typed: string, now: Date): Playlist[] {
  return edit(list, id, now, (p) => (typed.trim() === "" || typed.trim() === p.name ? null : { name: playlistName(typed, list) }));
}

/** A song is in a playlist once; adding it again changes nothing. */
export function addToPlaylist(list: readonly Playlist[], id: string, slug: string, now: Date): Playlist[] {
  return edit(list, id, now, (p) => (p.songSlugs.includes(slug) ? null : { songSlugs: [...p.songSlugs, slug] }));
}

export function removeFromPlaylist(list: readonly Playlist[], id: string, slug: string, now: Date): Playlist[] {
  return edit(list, id, now, (p) => (p.songSlugs.includes(slug) ? { songSlugs: p.songSlugs.filter((s) => s !== slug) } : null));
}

export const deletePlaylist = (list: readonly Playlist[], id: string): Playlist[] => list.filter((p) => p.id !== id);

/** Most recently changed first. */
export const recentPlaylists = (list: readonly Playlist[]): Playlist[] => [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
