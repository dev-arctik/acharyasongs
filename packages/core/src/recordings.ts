// packages/core/src/recordings.ts
// Display labels for a song's recordings.
// A performer can appear more than once on one song — the source genuinely has two separate
// recordings by HH Lokanatha Swami of "Radha Krsna Prana Mora". Rendering both as the bare
// name looks like a duplicate row rather than a choice between two performances.

import type { Recording } from "./types.js";

/**
 * Maps recording id -> the label to show. Performers who appear once keep their plain name;
 * those who appear more than once are numbered in list order.
 */
export function recordingTakes(recordings: readonly Recording[]): Map<string, number | null> {
  const total = new Map<string, number>();
  for (const r of recordings) total.set(r.performerId, (total.get(r.performerId) ?? 0) + 1);

  const seen = new Map<string, number>();
  const takes = new Map<string, number | null>();
  for (const r of recordings) {
    if ((total.get(r.performerId) ?? 0) < 2) {
      takes.set(r.id, null);
      continue;
    }
    const n = (seen.get(r.performerId) ?? 0) + 1;
    seen.set(r.performerId, n);
    takes.set(r.id, n);
  }
  return takes;
}

export function recordingLabels(recordings: readonly Recording[]): Map<string, string> {
  const total = new Map<string, number>();
  for (const r of recordings) total.set(r.performerId, (total.get(r.performerId) ?? 0) + 1);

  const seen = new Map<string, number>();
  const labels = new Map<string, string>();
  for (const r of recordings) {
    if ((total.get(r.performerId) ?? 0) < 2) {
      labels.set(r.id, r.performerName);
      continue;
    }
    const n = (seen.get(r.performerId) ?? 0) + 1;
    seen.set(r.performerId, n);
    labels.set(r.id, `${r.performerName} · recording ${n}`);
  }
  return labels;
}
