// packages/core/src/home.ts
// The home page as data: a greeting, the quick shuffles, and the shelves in order. Built here so both apps open on the same page and only draw it.
// The rules behind each shelf are in explore.ts and ordering.ts; this file decides which appear, in what order, and what they are called.

import { becauseYouListen, dayPart, favouredSingersSongs, moodFor, moodsForDayPart, moodsWithCounts, type DayPart } from "./explore.js";
import { sortPerformers } from "./grouping.js";
import { indexBySlug, pickRows } from "./lookup.js";
import type { ListenerState } from "./persisted.js";
import type { QueueSource } from "./queue.js";
import { acaryaTile, booksWithSongs, bookTile, moodTile, singerTile, songTile, type Tile } from "./tiles.js";
import type { Book, Composer, ListenerPrefs, Performer, SongSummary } from "./types.js";

const GREETING: Record<DayPart, string> = { morning: "Good morning", day: "Good afternoon", evening: "Good evening", night: "Good evening" };
const PART_WORD: Record<DayPart, string> = { morning: "This morning", day: "This afternoon", evening: "This evening", night: "Tonight" };

/** Enough to browse with a thumb; everything else is one tap away behind "Show all". */
const SHELF_LENGTH = 12;
const HOME_MOODS = 8;

export interface HomeShuffle {
  text: string;
  songs: SongSummary[];
  source: QueueSource;
}

export interface HomeShelf {
  title: string;
  /** Where "Show all" leads. */
  more?: string;
  tiles: Tile[];
}

export interface HomePage {
  greeting: string;
  /** The first is the main one. */
  shuffles: HomeShuffle[];
  shelves: HomeShelf[];
}

export interface HomeInput {
  songs: readonly SongSummary[];
  performers: readonly Performer[];
  composers: readonly Composer[];
  books: readonly Book[];
  /** Singer id -> slugs of the songs they sing. */
  songSlugsByPerformer: Readonly<Record<string, readonly string[]>>;
  prefs: ListenerPrefs;
  state: Pick<ListenerState, "likedSongSlugs" | "recentSongSlugs">;
  now: Date;
}

/** An even spread through the collection that moves on by one each day, so the page is steady within a day but not always the same. */
export function sampleForDay<T>(items: readonly T[], count: number, day: number): T[] {
  if (items.length <= count) return [...items];
  const step = Math.floor(items.length / count);
  return Array.from({ length: count }, (_, i) => items[(day + i * step) % items.length]!);
}

function homeShuffles({ songs, songSlugsByPerformer, prefs }: HomeInput, part: DayPart): HomeShuffle[] {
  const shuffles: HomeShuffle[] = [{ text: "Shuffle", songs: [...songs], source: { kind: "shuffle", label: "Shuffle" } }];

  // Only once there is someone to lean toward: a "your singers" button that plays the whole corpus would be a lie.
  const theirs = favouredSingersSongs(songs, songSlugsByPerformer, prefs);
  if (theirs.length > 0) shuffles.push({ text: "Your singers", songs: theirs, source: { kind: "shuffle", label: "Your singers" } });

  const themes = moodsForDayPart(part);
  const mood = moodFor(themes[0]!);
  const suited = songs.filter((s) => s.hasAudio && themes.includes(s.theme));
  if (mood && suited.length > 0) shuffles.push({ text: `${PART_WORD[part]} · ${mood.label}`, songs: suited, source: { kind: "mood", label: mood.label } });
  return shuffles;
}

export function homePage(input: HomeInput): HomePage {
  const { songs, performers, composers, books, songSlugsByPerformer, prefs, state, now } = input;
  const part = dayPart(now.getHours());
  const bySlug = indexBySlug(songs);
  const because = becauseYouListen(songs, songSlugsByPerformer, prefs, state.recentSongSlugs);
  const becauseName = because && performers.find((p) => p.id === because.performerId)?.name;
  const playable = songs.filter((s) => s.hasAudio);
  const firstTiles = <T>(items: readonly T[], toTile: (item: T) => Tile): Tile[] => items.slice(0, SHELF_LENGTH).map(toTile);

  const shelves: HomeShelf[] = [
    { title: "Jump back in", more: "/library", tiles: firstTiles(pickRows(state.recentSongSlugs, bySlug), (s) => songTile(s)) },
    // Without the singer's name the shelf could not say why it is there, so it waits for it.
    ...(because && becauseName ? [{ title: `Because you listen to ${becauseName}`, more: `/performers/${because.performerId}`, tiles: because.songs.map((s) => songTile(s)) }] : []),
    { title: "Saved songs", more: "/library", tiles: firstTiles(pickRows(state.likedSongSlugs, bySlug), (s) => songTile(s)) },
    { title: "Explore by mood", more: "/explore", tiles: moodsWithCounts(songs).slice(0, HOME_MOODS).map(moodTile) },
    { title: "Songs to listen to", more: "/songs", tiles: sampleForDay(playable, SHELF_LENGTH, now.getDate()).map((s) => songTile(s, "voices")) },
    { title: "The acaryas who wrote them", more: "/composers", tiles: firstTiles(composers, (c) => acaryaTile(c)) },
    { title: "Voices to follow", more: "/performers", tiles: firstTiles(sortPerformers(performers), singerTile) },
    { title: "Songbooks", more: "/books", tiles: booksWithSongs(books).map(bookTile) },
  ];

  return { greeting: GREETING[part], shuffles: homeShuffles(input, part), shelves: shelves.filter((shelf) => shelf.tiles.length > 0) };
}
