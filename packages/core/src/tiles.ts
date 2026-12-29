// packages/core/src/tiles.ts
// What a card says and where it leads, for everything the apps show as one: songs, moods, singers, acaryas and songbooks.
// Both apps use the same addresses for the same pages, so a tile carries its path and each app only draws it.

import { countOf } from "./count.js";
import type { Mood } from "./explore.js";
import { stripLeadingNumber } from "./grouping.js";
import type { SongTheme } from "./themes.js";
import type { Book, Composer, Performer, SongSummary } from "./types.js";

export interface Tile {
  to: string;
  id: string;
  title: string;
  subtitle: string;
  /** A person is round and falls back to initials; a book has no picture of its own. */
  kind: "song" | "person" | "book";
  theme?: SongTheme;
  photoUrl?: string;
}

/** `about` "voices" says how many sing it, for a list whose point is listening; otherwise it says who wrote it. */
export function songTile(song: SongSummary, about: "author" | "voices" = "author"): Tile {
  return {
    to: `/songs/${song.slug}`,
    id: song.slug,
    // The number is the song's place in its songbook, which means nothing on a shelf of mixed songs.
    title: stripLeadingNumber(song.title),
    subtitle: about === "voices" ? countOf(song.recordingCount, "recording") : (song.composerName ?? song.bookName ?? ""),
    kind: "song",
    theme: song.theme,
  };
}

export function moodTile({ mood, count }: { mood: Mood; count: number }): Tile {
  return { to: `/explore/${mood.theme}`, id: `mood-${mood.theme}`, title: mood.label, subtitle: countOf(count, "song"), kind: "song", theme: mood.theme };
}

export function singerTile(singer: Performer): Tile {
  return {
    to: `/performers/${singer.id}`,
    id: singer.id,
    title: singer.name,
    subtitle: singer.isGroup ? "Group" : countOf(singer.recordingCount, "recording"),
    kind: "person",
    photoUrl: singer.photoUrl,
  };
}

/** `about` "songs" suits a list ordered by how much each wrote, so the order explains itself. */
export function acaryaTile(acarya: Composer, about: "years" | "songs" = "years"): Tile {
  const songs = countOf(acarya.songCount, "song");
  return { to: `/composers/${acarya.id}`, id: acarya.id, title: acarya.name, subtitle: about === "years" ? (acarya.lived ?? songs) : songs, kind: "person", photoUrl: acarya.photoUrl };
}

/** The source names nine songbooks it has no text for. Listing them would only lead to empty pages. */
export const booksWithSongs = (books: readonly Book[]): Book[] => books.filter((b) => b.songCount > 0);

export function bookTile(book: Book): Tile {
  return { to: `/books/${book.id}`, id: book.id, title: book.name, subtitle: countOf(book.songCount, "song"), kind: "book" };
}
