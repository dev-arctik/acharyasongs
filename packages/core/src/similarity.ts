// packages/core/src/similarity.ts
// Which singers are alike, measured from the collection itself: two singers are similar when they sing many of the same songs.
// There are no other listeners to learn from (no backend, no accounts), so shared repertoire is the honest signal available — it reflects the same tradition, the same kirtan circles, the same acaryas.

/** Overlap of two repertoires: shared songs over all songs either sings. 0 = nothing in common, 1 = identical. */
export function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let shared = 0;
  for (const x of small) if (large.has(x)) shared++;
  return shared / (a.size + b.size - shared);
}

/** For a singer the listener has no history with: how close they are to someone the listener does like, and to whom. */
export interface SimilarityBoost {
  /** 0..1 — the similarity, scaled by how strongly the listener likes the singer it resembles. */
  boost: number;
  /** The liked singer this one resembles, for the "why" line. */
  likeId: string;
}

/**
 * Spreads the listener's liking to singers with overlapping repertoire.
 * `liked` maps performerId -> how strongly the listener likes them (any positive scale); the strongest liked singer counts in full, the others in proportion.
 * A liked singer is never boosted by its own similarity, and pairs below `minSimilarity` are ignored so a couple of shared songs do not read as kinship.
 */
export function similarityBoosts(
  liked: Readonly<Record<string, number>>,
  songSlugsByPerformer: Readonly<Record<string, readonly string[]>>,
  minSimilarity = 0.05,
): Record<string, SimilarityBoost> {
  const likedEntries = Object.entries(liked).filter(([, w]) => w > 0);
  if (likedEntries.length === 0) return {};
  const strongest = Math.max(...likedEntries.map(([, w]) => w));

  const sets = new Map<string, Set<string>>();
  for (const [id, slugs] of Object.entries(songSlugsByPerformer)) sets.set(id, new Set(slugs));

  const out: Record<string, SimilarityBoost> = {};
  for (const [candidate, repertoire] of sets) {
    if (liked[candidate] !== undefined && liked[candidate]! > 0) continue;
    let best: SimilarityBoost | null = null;
    for (const [likeId, weight] of likedEntries) {
      const theirs = sets.get(likeId);
      if (!theirs) continue;
      const sim = jaccard(repertoire, theirs);
      if (sim < minSimilarity) continue;
      const boost = sim * (weight / strongest);
      // Ties go to the lexically first liked singer, so the "why" line is stable between renders.
      if (!best || boost > best.boost || (boost === best.boost && likeId < best.likeId)) best = { boost, likeId };
    }
    if (best) out[candidate] = best;
  }
  return out;
}

/** performerId -> slugs becomes slug -> performerIds: who sings each song, without loading any song file. */
export function performersBySong(songSlugsByPerformer: Readonly<Record<string, readonly string[]>>): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [id, slugs] of Object.entries(songSlugsByPerformer)) {
    for (const slug of slugs) (out[slug] ??= []).push(id);
  }
  return out;
}
