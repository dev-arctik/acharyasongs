// packages/core/src/taste.ts
// What one listener's own listening says about their taste: which singers they actually listen to, and which voice they want for each song.
// Learned on the device from real listens, not button presses, and fading with time so this month's habits outweigh last year's.
// Pure and serialisable, so the web app stores it in localStorage and the mobile app can store the same shape.

/** A score as it stood at time `at`. Kept undecayed so a write is cheap; read through decayedScore(). */
export interface Signal {
  score: number;
  /** Milliseconds since the epoch. */
  at: number;
}

export interface Taste {
  /** performerId -> how much the listener listens to this singer at all. */
  performers: Record<string, Signal>;
  /**
   * performerId -> how often the listener skips this singer, anywhere. Counted up (positive) and fading on the normal half-life, because across many songs skips stop being noise and become a pattern.
   * Without it a singer who is the only voice on many songs (Srila Prabhupada is the only voice on 188 of the 458 playable songs) climbed into the favourites from the plays a listener let run, however often they skipped him.
   */
  performerSkips: Record<string, Signal>;
  /** songSlug -> performerId -> the listener's verdict on that voice for that song. Negative after early skips. */
  songVoices: Record<string, Record<string, Signal>>;
}

export function emptyTaste(): Taste {
  return { performers: {}, performerSkips: {}, songVoices: {} };
}

/** A listen from a month ago counts half as much as one today. Short enough to follow a change of taste, long enough that a busy week does not erase years. */
export const HALF_LIFE_DAYS = 30;

/**
 * A skip fades three times as fast. Skips are noisy evidence — listeners skip songs they love because they heard them yesterday — so a skip is a "not now" that should not outlive the moment (recsys literature on skip signals; see the build notes).
 */
export const SKIP_HALF_LIFE_DAYS = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The thresholds that turn playing time into a verdict.
 * 30 seconds is the industry's own line for "this was a listen". A skip needs a decision, so only a quick move away counts: under 15 seconds.
 */
export const LISTEN_RULES = { listenedSec: 30, listenedShare: 0.5, skippedSec: 15 } as const;

/** Scores that have faded below this are dropped, so stored taste stays small however long the app is used. */
const FORGET_BELOW = 0.05;

export type ListenOutcome = "listened" | "skipped" | "neutral";

/** How a track stopped being the one playing. Only moving on to another track can be a skip; closing the app or pressing stop is not a verdict on the voice. */
export type ListenEnd = "ended" | "moved-on" | "left";

/**
 * Classifies one play of one recording.
 * `listenedSec` is time actually played, not the playhead position, so seeking forward does not count as listening.
 */
export function classifyListen(listenedSec: number, durationSec: number | null, end: ListenEnd): ListenOutcome {
  // Reaching the end is not proof of listening: seeking to the last seconds of a kirtan also ends it. A short track played through still qualifies on its share.
  const longEnough = listenedSec >= LISTEN_RULES.listenedSec;
  const mostOfIt = durationSec !== null && durationSec > 0 && listenedSec >= durationSec * LISTEN_RULES.listenedShare;
  if (longEnough || mostOfIt) return "listened";
  if (end === "moved-on" && listenedSec < LISTEN_RULES.skippedSec) return "skipped";
  return "neutral";
}

/** timeupdate fires about four times a second. Slack on top of the wall clock absorbs jitter between the two clocks. */
const TICK_SLACK_SEC = 1;

/**
 * How much of one gap between two playhead readings was really listening.
 * The playhead alone cannot tell a seek from a stretch the browser reported late (a locked phone can go many seconds between updates), so it is checked against the wall clock: the playhead may not have moved further than real time allows.
 * A backward move, or a jump far beyond the elapsed time, is a seek and counts for nothing.
 */
export function listenedInTick(positionDeltaSec: number, wallDeltaSec: number, playbackRate = 1): number {
  if (positionDeltaSec <= 0 || wallDeltaSec <= 0) return 0;
  return positionDeltaSec <= wallDeltaSec * playbackRate + TICK_SLACK_SEC ? positionDeltaSec : 0;
}

/** The score of a signal as of `now`, after exponential fading. Negative scores fade on the shorter skip half-life. */
export function decayedScore(signal: Signal | undefined, now: number): number {
  if (!signal) return 0;
  const days = Math.max(0, now - signal.at) / DAY_MS;
  const halfLife = signal.score < 0 ? SKIP_HALF_LIFE_DAYS : HALF_LIFE_DAYS;
  return signal.score * Math.pow(0.5, days / halfLife);
}

function bump(signal: Signal | undefined, delta: number, now: number): Signal {
  return { score: decayedScore(signal, now) + delta, at: now };
}

/**
 * Folds one classified listen into the listener's taste.
 * A listen raises both the singer overall and that voice for that song. A skip lowers that voice for that song sharply, and adds to the singer's skip count: one skip barely moves a singer, but skipping them more often than not keeps them out of the favourites.
 */
export function recordListen(
  taste: Taste,
  input: { performerId: string; songSlug: string; outcome: ListenOutcome; now: number },
): Taste {
  const { performerId, songSlug, outcome, now } = input;
  if (outcome === "neutral") return taste;

  const voices = taste.songVoices[songSlug] ?? {};
  const delta = outcome === "listened" ? 1 : -1;
  const songVoices = { ...taste.songVoices, [songSlug]: { ...voices, [performerId]: bump(voices[performerId], delta, now) } };
  const performers =
    outcome === "listened"
      ? { ...taste.performers, [performerId]: bump(taste.performers[performerId], 1, now) }
      : taste.performers;
  const performerSkips =
    outcome === "skipped"
      ? { ...taste.performerSkips, [performerId]: bump(taste.performerSkips[performerId], 1, now) }
      : taste.performerSkips;
  return { performers, performerSkips, songVoices };
}

/** The current, faded scores, ready for ranking. */
export interface TasteScores {
  /** Listens minus skips per singer: positive only for singers the listener hears out more often than they skip. */
  performers: Record<string, number>;
  songVoices: Record<string, Record<string, number>>;
}

export function tasteScores(taste: Taste, now: number): TasteScores {
  const performers: Record<string, number> = {};
  for (const id of new Set([...Object.keys(taste.performers), ...Object.keys(taste.performerSkips)])) {
    const v = decayedScore(taste.performers[id], now) - decayedScore(taste.performerSkips[id], now);
    if (Math.abs(v) >= FORGET_BELOW) performers[id] = v;
  }
  const songVoices: Record<string, Record<string, number>> = {};
  for (const [slug, voices] of Object.entries(taste.songVoices)) {
    const out: Record<string, number> = {};
    for (const [id, s] of Object.entries(voices)) {
      const v = decayedScore(s, now);
      if (Math.abs(v) >= FORGET_BELOW) out[id] = v;
    }
    if (Object.keys(out).length > 0) songVoices[slug] = out;
  }
  return { performers, songVoices };
}

/** Drops signals that have faded to nothing. Run before saving so storage does not grow for ever. */
export function pruneTaste(taste: Taste, now: number): Taste {
  const keep = (s: Signal) => Math.abs(decayedScore(s, now)) >= FORGET_BELOW;
  const performers = Object.fromEntries(Object.entries(taste.performers).filter(([, s]) => keep(s)));
  const performerSkips = Object.fromEntries(Object.entries(taste.performerSkips).filter(([, s]) => keep(s)));
  const songVoices: Record<string, Record<string, Signal>> = {};
  for (const [slug, voices] of Object.entries(taste.songVoices)) {
    const kept = Object.fromEntries(Object.entries(voices).filter(([, s]) => keep(s)));
    if (Object.keys(kept).length > 0) songVoices[slug] = kept;
  }
  return { performers, performerSkips, songVoices };
}

/**
 * How much the listener likes each singer, on one scale, for spreading that liking to similar singers.
 * A follow is an explicit statement and outweighs everything; a saved song says more than a listen; listening counts as it is.
 */
export function likingByPerformer(input: {
  listenScores: Readonly<Record<string, number>>;
  savedCounts: Readonly<Record<string, number>>;
  followedIds: readonly string[];
}): Record<string, number> {
  const liked: Record<string, number> = {};
  for (const [id, v] of Object.entries(input.listenScores)) if (v > 0) liked[id] = v;
  for (const [id, n] of Object.entries(input.savedCounts)) liked[id] = (liked[id] ?? 0) + 2 * n;
  for (const id of input.followedIds) liked[id] = (liked[id] ?? 0) + 10;
  return liked;
}

/** The singers the listener listens to most, strongest first. Used to widen shuffle's favoured pool beyond explicit follows. */
export function topPerformers(scores: Readonly<Record<string, number>>, limit: number, minScore = 2): string[] {
  return Object.entries(scores)
    .filter(([, v]) => v >= minScore)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([id]) => id);
}
