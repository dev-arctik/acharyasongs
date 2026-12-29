// packages/core/src/ordering.ts
// Ranks a song's recordings by what the listener has shown they like, and orders whole collections for "Play all".
// This is the mechanism that makes shuffle feel personal: playlists hold songs, and the
// performer is resolved here at play time rather than being curated by hand.

import { countOf } from "./count.js";
import { topPerformers } from "./taste.js";
import type { ListenerPrefs, Performer, Recording, SongSummary } from "./types.js";

/** Why a recording ranked where it did. Surfaced in the UI so the choice is never mysterious. */
export interface RecordingRank {
  recording: Recording;
  score: number;
  reasons: string[];
}

export interface OrderOptions {
  /** Used for the no-preference fallback (better-represented performers lead) and to name singers in reasons. */
  performers?: ReadonlyMap<string, Performer>;
  /** The song being ranked, so the listener's per-song voice memory applies. Without it only general taste counts. */
  songSlug?: string;
}

/**
 * Weights are deliberately an order of magnitude apart so a stronger signal always wins
 * outright rather than being outvoted by an accumulation of weaker ones. A follow is an
 * explicit statement and should never lose to play counts.
 *
 * The per-song voice sits above a follow: having listened to this exact voice on this exact song is more specific than liking a singer in general.
 * A skip on this song pulls that voice down hard, but not below the floor of a follow plus nothing else, so one hasty skip cannot bury a followed singer everywhere.
 */
const WEIGHT = {
  songVoice: 2000,
  songVoicePerListen: 100,
  songSkip: -300,
  followed: 1000,
  playlist: 100,
  listened: 20,
  recent: 60,
  similar: 50,
} as const;

/** Signals saturate, so one obsessively replayed song or singer cannot dominate forever. */
const CAP = { songVoice: 5, songSkip: 3, playlist: 5, listened: 10, recent: 5 } as const;

/** Below these the evidence is too thin to act on or to mention. */
const MIN = { songVoice: 0.5, songSkip: -0.5, listened: 1 } as const;

export interface PerformerScore {
  score: number;
  reasons: string[];
}

/**
 * How much the listener wants this singer, optionally on one specific song. The one scorer behind every ordering decision, so the weights and the reasons can never disagree between the song page, Play all and shuffle.
 */
export function scorePerformer(
  performerId: string,
  performerName: string,
  prefs: ListenerPrefs,
  opts: OrderOptions = {},
): PerformerScore {
  const reasons: string[] = [];
  let score = 0;

  const voice = opts.songSlug ? prefs.songVoiceScores[opts.songSlug]?.[performerId] ?? 0 : 0;
  if (voice >= MIN.songVoice) {
    score += WEIGHT.songVoice + WEIGHT.songVoicePerListen * Math.min(voice, CAP.songVoice);
    reasons.push(`you've listened to ${performerName} sing this`);
  } else if (voice <= MIN.songSkip) {
    // Not given as a reason: "first because you skipped them" is never why something leads.
    score += WEIGHT.songSkip * Math.min(-voice, CAP.songSkip);
  }

  if (prefs.followedPerformerIds.includes(performerId)) {
    score += WEIGHT.followed;
    reasons.push(`you follow ${performerName}`);
  }

  const inPlaylists = prefs.playlistPerformerCounts[performerId] ?? 0;
  if (inPlaylists > 0) {
    score += WEIGHT.playlist * Math.min(inPlaylists, CAP.playlist);
    reasons.push(`${countOf(inPlaylists, "song")} you saved`);
  }

  const listened = prefs.listenScores[performerId] ?? 0;
  if (listened >= MIN.listened) {
    score += WEIGHT.listened * Math.min(listened, CAP.listened);
    reasons.push(`you listen to ${performerName} often`);
  }

  const recentAt = prefs.recentPerformerIds.indexOf(performerId);
  if (recentAt >= 0 && recentAt < CAP.recent) {
    score += WEIGHT.recent - recentAt * 10;
    reasons.push("played recently");
  }

  // Only for singers the listener has no direct history with: the point is to fill a gap, not to second-guess what they already told us.
  const similar = prefs.similarity[performerId];
  if (similar && score === 0) {
    score += WEIGHT.similar * similar.boost;
    const likeName = opts.performers?.get(similar.likeId)?.name ?? similar.likeId;
    reasons.push(`they sing many of the same songs as ${likeName}`);
  }

  return { score, reasons };
}

export function rankRecordings(
  recordings: readonly Recording[],
  prefs: ListenerPrefs,
  opts: OrderOptions = {},
): RecordingRank[] {
  const ranked = recordings.map((recording) => ({
    recording,
    ...scorePerformer(recording.performerId, recording.performerName, prefs, opts),
  }));

  // Ties break on how widely the performer is represented, then on id, so the order is
  // stable across renders and identical between the web and mobile apps.
  const breadth = (r: Recording) => opts.performers?.get(r.performerId)?.recordingCount ?? 0;
  return ranked.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const d = breadth(b.recording) - breadth(a.recording);
    if (d !== 0) return d;
    return a.recording.id.localeCompare(b.recording.id);
  });
}

/** The ordered recordings alone, for rendering a list. */
export function orderRecordings(
  recordings: readonly Recording[],
  prefs: ListenerPrefs,
  opts: OrderOptions = {},
): Recording[] {
  return rankRecordings(recordings, prefs, opts).map((r) => r.recording);
}

/** The one to play when the listener did not choose a performer themselves. */
export function pickRecording(
  recordings: readonly Recording[],
  prefs: ListenerPrefs,
  opts: OrderOptions = {},
): Recording | null {
  return rankRecordings(recordings, prefs, opts)[0]?.recording ?? null;
}

/** One short sentence for the UI. Null when nothing is known, so we say nothing rather than invent a reason. */
export function explainRank(rank: RecordingRank): string | null {
  if (rank.reasons.length === 0) return null;
  return `First because ${rank.reasons[0]}`;
}

/**
 * The next voice worth trying on a song the listener already knows: the best-ranked recording by a singer they have not yet listened to on this song.
 * Null until they have a voice for this song (no history means nothing to compare against), and null when every voice has been heard.
 */
export function anotherVoice(ranked: readonly RecordingRank[], prefs: ListenerPrefs, songSlug: string): Recording | null {
  const heard = prefs.songVoiceScores[songSlug] ?? {};
  if (!Object.values(heard).some((v) => v >= MIN.songVoice)) return null;
  const leader = ranked[0]?.recording.performerId;
  const next = ranked.find(({ recording: r }) => r.performerId !== leader && heard[r.performerId] === undefined);
  return next?.recording ?? null;
}

/**
 * performerId -> how many songs feature them, counting each performer once per song.
 * One song with ten recordings by one singer must not outweigh ten songs by ten different singers.
 */
export function countPerformersPerSong(songs: Iterable<readonly string[]>): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const ids of songs) {
    for (const id of new Set(ids)) counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
}

/**
 * The playlist weight from what is saved NOW. Derived rather than kept as a running counter, because a counter goes stale as soon as a save and an unsave pass different performer lists (B14).
 * A slug that is no longer saved, or whose performers were never recorded, contributes nothing.
 */
export function savedPerformerCounts(
  savedSlugs: readonly string[],
  performersBySlug: Readonly<Record<string, readonly string[]>>,
): Record<string, number> {
  return countPerformersPerSong(savedSlugs.map((slug) => performersBySlug[slug] ?? []));
}

/**
 * Derives listening preferences from what the app has recorded. Playlists are the implicit
 * signal — a listener who keeps saving songs sung by one voice is telling us something even
 * if they never pressed follow.
 */
export function derivePrefs(input: {
  followedPerformerIds?: string[];
  followedComposerIds?: string[];
  playlistSongRecordings?: readonly Recording[][];
  listenScores?: Record<string, number>;
  songVoiceScores?: Record<string, Record<string, number>>;
  recentPerformerIds?: string[];
}): ListenerPrefs {
  const playlistPerformerCounts = countPerformersPerSong(
    (input.playlistSongRecordings ?? []).map((song) => song.map((r) => r.performerId)),
  );
  return {
    followedPerformerIds: input.followedPerformerIds ?? [],
    followedComposerIds: input.followedComposerIds ?? [],
    playlistPerformerCounts,
    listenScores: input.listenScores ?? {},
    songVoiceScores: input.songVoiceScores ?? {},
    similarity: {},
    recentPerformerIds: input.recentPerformerIds ?? [],
  };
}

/**
 * The singers shuffle leans toward: everyone followed, plus the few the listener actually listens to most.
 * Without the listened ones, a listener who never presses follow got a shuffle that knew nothing about them.
 */
export function favouredPerformers(prefs: ListenerPrefs, topListened = 5): string[] {
  return [...new Set([...prefs.followedPerformerIds, ...topPerformers(prefs.listenScores, topListened)])];
}

/**
 * Picks which song to shuffle to.
 *
 * Ordering a song's recordings by taste is only half the feature: if the song itself is drawn
 * uniformly from the whole corpus, following a singer almost never changes what you hear,
 * because most songs do not include them at all. So the pool is biased toward songs the
 * favoured singers actually sing.
 *
 * The bias is partial on purpose. Drawing only from favoured singers would turn shuffle into a
 * filter and the listener would stop discovering anything — `favouredShare` is the proportion
 * of draws that come from the favoured pool.
 */
export function pickShuffleSlug(
  slugsWithAudio: readonly string[],
  songSlugsByPerformer: Readonly<Record<string, readonly string[]>>,
  prefs: ListenerPrefs,
  random: () => number = Math.random,
  favouredShare = 0.7,
): string | null {
  if (slugsWithAudio.length === 0) return null;

  const eligible = new Set(slugsWithAudio);
  const favoured = new Set<string>();
  for (const id of favouredPerformers(prefs)) {
    for (const slug of songSlugsByPerformer[id] ?? []) {
      if (eligible.has(slug)) favoured.add(slug);
    }
  }

  const pool = favoured.size > 0 && random() < favouredShare ? [...favoured] : slugsWithAudio;
  return pool[Math.floor(random() * pool.length)] ?? null;
}

/**
 * Orders a collection for "Play all": saved songs first, then the songs the listener is most likely to want, then the rest in the collection's own order.
 *
 * Each song's pull is the best score among the singers who sing it — or, on a singer's page, that singer's own standing on that song — computed from the reverse index, so no song file has to be loaded to decide the order.
 * Songs without audio are dropped: there is nothing to play.
 */
export function orderCollection(
  songs: readonly SongSummary[],
  ctx: {
    prefs: ListenerPrefs;
    likedSlugs: readonly string[];
    /** slug -> performerIds who sing it (performersBySong of the reverse index). */
    performersBySlug: Readonly<Record<string, readonly string[]>>;
    /** On a singer's page, rank by their own voice on each song rather than by whoever the listener likes best. */
    preferPerformerId?: string;
  },
): SongSummary[] {
  const liked = new Set(ctx.likedSlugs);
  const pull = (slug: string): number => {
    const singers = ctx.preferPerformerId ? [ctx.preferPerformerId] : ctx.performersBySlug[slug] ?? [];
    let best = 0;
    for (const id of singers) best = Math.max(best, scorePerformer(id, id, ctx.prefs, { songSlug: slug }).score);
    return best;
  };

  return songs
    .map((song, i) => ({ song, i, liked: liked.has(song.slug), pull: pull(song.slug) }))
    .filter((x) => x.song.hasAudio)
    .sort((a, b) => Number(b.liked) - Number(a.liked) || b.pull - a.pull || a.i - b.i)
    .map((x) => x.song);
}
