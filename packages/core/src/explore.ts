// packages/core/src/explore.ts
// The home page's ways in, and how shuffle draws: the part of the day, shuffles that lean toward the listener's singers, and "because you listen to" picks.
// Kept here rather than in the web app so the mobile app opens on the same home page from the same rules.

import { favouredPerformers, pickShuffleSlug } from "./ordering.js";
import { isMixable } from "./collections.js";
import { shuffled } from "./queue.js";
import { topPerformers } from "./taste.js";
import type { ListenerPrefs, SongSummary } from "./types.js";

export type DayPart = "morning" | "day" | "evening" | "night";

/** Local hour to part of the day, following the shape of a temple day: mangala arati before dawn, sandhya arati at dusk. */
export function dayPart(hour: number): DayPart {
  if (hour >= 4 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "day";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

/**
 * A run of distinct songs for a quick shuffle, each draw leaning toward the listener's favoured singers (pickShuffleSlug).
 * Draws stop at `count` songs or after a bounded number of tries, so a small pool cannot spin forever on repeats.
 */
export function drawShuffle(
  slugsWithAudio: readonly string[],
  songSlugsByPerformer: Readonly<Record<string, readonly string[]>>,
  prefs: ListenerPrefs,
  count = 25,
  random: () => number = Math.random,
): string[] {
  const picked = new Set<string>();
  const want = Math.min(count, slugsWithAudio.length);
  for (let tries = 0; tries < want * 4 && picked.size < want; tries++) {
    const s = pickShuffleSlug(slugsWithAudio, songSlugsByPerformer, prefs, random);
    if (s) picked.add(s);
  }
  return [...picked];
}

/**
 * Every song of a collection in shuffled order: the opening leans toward the listener's singers, and the rest follow evenly, so nothing is left out.
 * `first` is the song the listener tapped, which plays before the shuffling starts.
 */
export function shuffleCollection(
  slugsWithAudio: readonly string[],
  songSlugsByPerformer: Readonly<Record<string, readonly string[]>>,
  prefs: ListenerPrefs,
  first?: string,
  random: () => number = Math.random,
): string[] {
  const rest = slugsWithAudio.filter((s) => s !== first);
  const opening = drawShuffle(rest, songSlugsByPerformer, prefs, 25, random);
  const drawn = new Set(opening);
  return [...(first === undefined ? [] : [first]), ...opening, ...shuffled(rest.filter((s) => !drawn.has(s)), random)];
}

/** The playable songs sung by the singers the listener favours, for "Shuffle your singers". Empty when no singer is favoured yet. */
export function favouredSingersSongs(
  songs: readonly SongSummary[],
  songSlugsByPerformer: Readonly<Record<string, readonly string[]>>,
  prefs: ListenerPrefs,
): SongSummary[] {
  const slugs = new Set(favouredPerformers(prefs).flatMap((id) => songSlugsByPerformer[id] ?? []));
  return songs.filter((s) => isMixable(s) && slugs.has(s.slug));
}

export interface BecauseYouListen {
  performerId: string;
  songs: SongSummary[];
}

/**
 * "Because you listen to X": songs by the singer the listener listens to most that they have not played lately.
 * Built on listening rather than follows on purpose: a follow already has its own page, and this shelf is the app noticing something the listener never said out loud.
 * Null when there is no singer with enough listening, or nothing new of theirs to offer.
 */
export function becauseYouListen(
  songs: readonly SongSummary[],
  songSlugsByPerformer: Readonly<Record<string, readonly string[]>>,
  prefs: ListenerPrefs,
  recentSongSlugs: readonly string[],
  limit = 12,
  minScore = 2,
): BecauseYouListen | null {
  const performerId = topPerformers(prefs.listenScores, 1, minScore)[0];
  if (!performerId) return null;
  const theirs = new Set(songSlugsByPerformer[performerId] ?? []);
  const recent = new Set(recentSongSlugs);
  const picks = songs.filter((s) => isMixable(s) && theirs.has(s.slug) && !recent.has(s.slug)).slice(0, limit);
  return picks.length > 0 ? { performerId, songs: picks } : null;
}
