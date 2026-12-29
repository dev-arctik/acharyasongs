// packages/core/src/explore.ts
// The home page's ways in: songs grouped by mood (the theme read from each song's own text), what suits the hour, quick shuffles, and "because you listen to" picks.
// Kept here rather than in the web app so the mobile app opens on the same home page from the same rules.

import { favouredPerformers, pickShuffleSlug } from "./ordering.js";
import { topPerformers } from "./taste.js";
import type { SongTheme } from "./themes.js";
import type { ListenerPrefs, SongSummary } from "./types.js";

export interface Mood {
  theme: SongTheme;
  /** What a devotee would call this group of songs, not the internal theme name. */
  label: string;
  blurb: string;
}

/** In browse order: the moods most people reach for first lead. "default" and "rain" are absent on purpose: one is "no clear theme", the other has two songs with audio. */
export const MOODS: readonly Mood[] = [
  { theme: "kirtan", label: "The holy name", blurb: "Songs that call out the names and draw you into kirtan." },
  { theme: "dawn", label: "Dawn", blurb: "Waking songs for the first hours, when the sun rises over Navadvipa." },
  { theme: "lamp", label: "Arati", blurb: "Songs for the lamp offering, sung before the deities." },
  { theme: "guru", label: "Guru and Vaishnavas", blurb: "Glorifying the spiritual master and the devotees." },
  { theme: "lotus", label: "Lotus feet", blurb: "Taking shelter at the lotus feet of the Lord and His devotees." },
  { theme: "grove", label: "Vrindavan", blurb: "The groves and bowers of Vraja, where Radha and Krishna meet." },
  { theme: "pastoral", label: "Cowherd Krishna", blurb: "Krishna with His flute, His cows and His cowherd friends." },
  { theme: "river", label: "Yamuna and Ganga", blurb: "Songs on the banks of the sacred rivers." },
  { theme: "night", label: "Moonlit night", blurb: "Songs of the night, under the moon of Vraja." },
  { theme: "surrender", label: "Surrender", blurb: "Prayers of taking refuge and giving oneself to Krishna." },
  { theme: "samsara", label: "Crossing the ocean", blurb: "Songs of the soul caught in birth and death, begging to be carried across." },
  { theme: "separation", label: "Longing", blurb: "Songs of separation and the tears of love." },
  { theme: "nectar", label: "Nectar", blurb: "The sweetness of Krishna's names, form and pastimes." },
  { theme: "dance", label: "Dancing", blurb: "Songs of Gaura and Nitai dancing in ecstasy." },
];

export function moodFor(theme: string): Mood | null {
  return MOODS.find((m) => m.theme === theme) ?? null;
}

/** Below this many playable songs a mood is too thin to offer as a place to go. */
export const MIN_MOOD_SONGS = 6;

/** Each mood with how many playable songs it holds, in browse order, leaving out the thin ones. */
export function moodsWithCounts(songs: readonly SongSummary[], min = MIN_MOOD_SONGS): { mood: Mood; count: number }[] {
  const counts = new Map<string, number>();
  for (const s of songs) if (s.hasAudio) counts.set(s.theme, (counts.get(s.theme) ?? 0) + 1);
  return MOODS.map((mood) => ({ mood, count: counts.get(mood.theme) ?? 0 })).filter((m) => m.count >= min);
}

/** The playable songs of one mood, in collection order. */
export function songsInMood(songs: readonly SongSummary[], theme: SongTheme): SongSummary[] {
  return songs.filter((s) => s.hasAudio && s.theme === theme);
}

export type DayPart = "morning" | "day" | "evening" | "night";

/** Local hour to part of the day, following the shape of a temple day: mangala arati before dawn, sandhya arati at dusk. */
export function dayPart(hour: number): DayPart {
  if (hour >= 4 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "day";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

/** What suits each part of the day. The first theme leads the quick shuffle; the rest widen its pool. */
const DAY_PART_MOODS: Record<DayPart, readonly SongTheme[]> = {
  morning: ["dawn", "guru", "kirtan"],
  day: ["pastoral", "grove", "river"],
  evening: ["lamp", "lotus", "kirtan"],
  night: ["night", "separation", "surrender"],
};

export function moodsForDayPart(part: DayPart): readonly SongTheme[] {
  return DAY_PART_MOODS[part];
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

/** The playable songs sung by the singers the listener favours, for "Shuffle your singers". Empty when no singer is favoured yet. */
export function favouredSingersSongs(
  songs: readonly SongSummary[],
  songSlugsByPerformer: Readonly<Record<string, readonly string[]>>,
  prefs: ListenerPrefs,
): SongSummary[] {
  const slugs = new Set(favouredPerformers(prefs).flatMap((id) => songSlugsByPerformer[id] ?? []));
  return songs.filter((s) => s.hasAudio && slugs.has(s.slug));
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
  const picks = songs.filter((s) => s.hasAudio && theirs.has(s.slug) && !recent.has(s.slug)).slice(0, limit);
  return picks.length > 0 ? { performerId, songs: picks } : null;
}
