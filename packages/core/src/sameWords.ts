// packages/core/src/sameWords.ts
// Recognises the same song written down twice. The songbooks hold many songs that also exist with recordings, spelled differently ("Gaurāṅga Balite Habe", "Gauranga Bolite Habe"), so titles cannot join them but the words can.

import { fold } from "./diacritics.js";

/** Runs of letters compared. Five is long enough that two different songs rarely share many. */
const RUN = 5;
/** Too little text to judge by. */
const MIN_RUNS = 30;
/** Measured on the corpus: every pair above this is the same song, and only three pairs lie between it and 0.3. */
const SAME = 0.4;

/** Letters only, with the usual spelling differences between Bengali and Sanskrit transliterations evened out. */
const sounds = (text: string): string =>
  fold(text).toLowerCase().replace(/[^a-z]/g, "").replace(/sh/g, "s").replace(/ch/g, "c").replace(/w/g, "v").replace(/oy/g, "ay").replace(/(.)\1/g, "$1");

function runsOf(text: string): Set<string> {
  const s = sounds(text);
  const runs = new Set<string>();
  for (let i = 0; i + RUN <= s.length; i++) runs.add(s.slice(i, i + RUN));
  return runs;
}

export interface Worded {
  slug: string;
  text: string;
}

/**
 * For each text, the slug among `known` that has the same words. Where several do, the first in `known` wins, so the caller lists its preferred ones first.
 */
export function matchByWords(texts: readonly Worded[], known: readonly Worded[]): Map<string, string> {
  const sizes = known.map(() => 0);
  const holders = new Map<string, number[]>();
  known.forEach(({ text }, i) => {
    const runs = runsOf(text);
    if (runs.size < MIN_RUNS) return;
    sizes[i] = runs.size;
    for (const run of runs) (holders.get(run) ?? holders.set(run, []).get(run)!).push(i);
  });

  const matches = new Map<string, string>();
  for (const { slug, text } of texts) {
    const runs = runsOf(text);
    if (runs.size < MIN_RUNS) continue;
    const shared = new Map<number, number>();
    for (const run of runs) for (const i of holders.get(run) ?? []) shared.set(i, (shared.get(i) ?? 0) + 1);
    const same = [...shared].filter(([i, n]) => n / (runs.size + sizes[i]! - n) >= SAME).map(([i]) => i);
    if (same.length > 0) matches.set(slug, known[Math.min(...same)]!.slug);
  }
  return matches;
}
