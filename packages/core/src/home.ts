// packages/core/src/home.ts
// The home page as data: a greeting, the quick shuffles and shortcuts, and the shelves in order. Built here so both apps open on the same page and only draw it.
// The rules behind each shelf are in explore.ts and ordering.ts; this file decides which appear, in what order, and what they are called.

import { collectionSongs, isMixable } from "./collections.js";
import { becauseYouListen, dayPart, favouredSingersSongs, type DayPart } from "./explore.js";
import { sortPerformers } from "./grouping.js";
import { indexBySlug, pickRows } from "./lookup.js";
import type { ListenerState } from "./persisted.js";
import type { QueueSource } from "./queue.js";
import { recentPlaylists } from "./playlists.js";
import { acaryaTile, playlistShortcut, savedShortcut, singerTile, songTile, type Shortcut, type Tile } from "./tiles.js";
import type { Collection, Composer, ListenerPrefs, Performer, SongSummary } from "./types.js";

const GREETING: Record<DayPart, string> = { morning: "Good morning", day: "Good afternoon", evening: "Good evening", night: "Good evening" };

/** Enough to browse with a thumb; everything else is one tap away behind "Show all". */
const SHELF_LENGTH = 12;
/** Four rows of two, which leaves the first shelf in view. */
const SHORTCUTS = 8;

/** The lists with a shelf of their own on the home page: what is sung in the temple every day, and the prayers. The rest are in the search page's doors. */
const LIST_SHELVES = ["temple-songs", "prayers"];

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
  /** Quick ways back in: what is saved, their playlists, who they follow and what they played, topped up with well-recorded singers for a newcomer. */
  shortcuts: Shortcut[];
  shelves: HomeShelf[];
}

export interface HomeInput {
  songs: readonly SongSummary[];
  /** The ready-made lists. A shelf appears for each one named in LIST_SHELVES. */
  collections: readonly Collection[];
  performers: readonly Performer[];
  composers: readonly Composer[];
  /** Singer id -> slugs of the songs they sing. */
  songSlugsByPerformer: Readonly<Record<string, readonly string[]>>;
  prefs: ListenerPrefs;
  state: Pick<ListenerState, "likedSongSlugs" | "recentSongSlugs" | "playlists" | "followedPerformerIds">;
  now: Date;
}

/** An even spread through the collection that moves on by one each day, so the page is steady within a day but not always the same. */
export function sampleForDay<T>(items: readonly T[], count: number, day: number): T[] {
  if (items.length <= count) return [...items];
  const step = Math.floor(items.length / count);
  return Array.from({ length: count }, (_, i) => items[(day + i * step) % items.length]!);
}

function homeShuffles({ songs, songSlugsByPerformer, prefs }: HomeInput): HomeShuffle[] {
  const shuffles: HomeShuffle[] = [{ text: "Shuffle", songs: songs.filter(isMixable), source: { kind: "shuffle", label: "Shuffle" } }];

  // Only once there is someone to lean toward: a "your singers" button that plays the whole corpus would be a lie.
  const theirs = favouredSingersSongs(songs, songSlugsByPerformer, prefs);
  if (theirs.length > 0) shuffles.push({ text: "Your singers", songs: theirs, source: { kind: "shuffle", label: "Your singers" } });
  return shuffles;
}

function homeShortcuts({ songs, performers, state }: HomeInput): Shortcut[] {
  const bySinger = sortPerformers(performers);
  const singer = (p: Performer): Shortcut => ({ ...singerTile(p), kind: "person" });
  const all: Shortcut[] = [
    ...(state.likedSongSlugs.length > 0 ? [savedShortcut()] : []),
    ...recentPlaylists(state.playlists).slice(0, 3).map(playlistShortcut),
    ...bySinger.filter((p) => state.followedPerformerIds.includes(p.id)).slice(0, 3).map(singer),
    ...pickRows(state.recentSongSlugs, indexBySlug(songs)).slice(0, 4).map((s): Shortcut => ({ ...songTile(s), kind: "song" })),
    ...bySinger.filter((p) => !p.isGroup).map(singer),
  ];
  return [...new Map(all.map((s) => [s.to, s])).values()].slice(0, SHORTCUTS);
}

export function homePage(input: HomeInput): HomePage {
  const { songs, collections, performers, composers, songSlugsByPerformer, prefs, state, now } = input;
  const part = dayPart(now.getHours());
  const bySlug = indexBySlug(songs);
  const because = becauseYouListen(songs, songSlugsByPerformer, prefs, state.recentSongSlugs);
  const becauseName = because && performers.find((p) => p.id === because.performerId)?.name;
  const playable = songs.filter(isMixable);
  const firstTiles = <T>(items: readonly T[], toTile: (item: T) => Tile): Tile[] => items.slice(0, SHELF_LENGTH).map(toTile);

  const listShelves = LIST_SHELVES.flatMap((id): HomeShelf[] => {
    const list = collections.find((c) => c.id === id);
    // Home is for pressing play, so what has no recording waits on the list's own page.
    const songsToPlay = list ? collectionSongs(list, bySlug).filter((s) => s.hasAudio) : [];
    return list ? [{ title: list.name, more: `/collections/${id}`, tiles: firstTiles(songsToPlay, (s) => songTile(s)) }] : [];
  });

  const shelves: HomeShelf[] = [
    { title: "Jump back in", more: "/library", tiles: firstTiles(pickRows(state.recentSongSlugs, bySlug), (s) => songTile(s)) },
    // Without the singer's name the shelf could not say why it is there, so it waits for it.
    ...(because && becauseName ? [{ title: `Because you listen to ${becauseName}`, more: `/performers/${because.performerId}`, tiles: because.songs.map((s) => songTile(s)) }] : []),
    { title: "Saved songs", more: "/library", tiles: firstTiles(pickRows(state.likedSongSlugs, bySlug), (s) => songTile(s)) },
    { title: "Songs to listen to", more: "/songs", tiles: sampleForDay(playable, SHELF_LENGTH, now.getDate()).map((s) => songTile(s, "voices")) },
    ...listShelves,
    { title: "The acaryas who wrote them", more: "/composers", tiles: firstTiles(composers, (c) => acaryaTile(c)) },
    { title: "Voices to follow", more: "/performers", tiles: firstTiles(sortPerformers(performers), singerTile) },
  ];

  return { greeting: GREETING[part], shuffles: homeShuffles(input), shortcuts: homeShortcuts(input), shelves: shelves.filter((shelf) => shelf.tiles.length > 0) };
}
