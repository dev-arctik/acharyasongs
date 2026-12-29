// packages/client/src/player/useShuffle.ts
// One way to shuffle any pool of songs — everything, a mood, the listener's singers — so every shuffle button on every page leans toward the listener's taste the same way.
// The draw itself is core drawShuffle; this hook gathers the data it needs and starts the queue. Opening the first song's lyrics is left to the app, since each has its own navigation.

import { useState } from "react";

import { drawShuffle, type QueueSource, type SongSummary } from "@acharyasongs/core";

import { loadSongsByPerformer } from "../data/corpus";
import { usePerformers } from "../browse/usePerformers";
import { useAsync } from "../data/useAsync";
import { useListener } from "../listener/ListenerProvider";
import { buildQueueItems } from "./buildQueue";
import { usePlayer } from "./PlayerProvider";

/** Enough to carry a long listening session without fetching a hundred song files up front. */
const SHUFFLE_LENGTH = 25;

export interface QuickShuffle {
  shuffle: (pool: readonly SongSummary[], source: QueueSource) => Promise<void>;
  /** Label of the shuffle being built, so only the button that was pressed shows it is busy. */
  pending: string | null;
  /** False while the who-sings-what index is still loading: a shuffle pressed then would ignore the listener's singers. */
  ready: boolean;
  bySinger: Record<string, string[]>;
}

/** `onStarted` gets the slug of the first song once it is playing. */
export function useShuffle(onStarted: (songSlug: string) => void): QuickShuffle {
  const byPerformer = useAsync(loadSongsByPerformer, []);
  const { performerMap } = usePerformers();
  const { prefs } = useListener();
  const { playQueue } = usePlayer();
  const [pending, setPending] = useState<string | null>(null);

  // If the index fails, shuffle unweighted rather than not at all.
  const bySinger = byPerformer.status === "ready" ? byPerformer.data : {};

  async function shuffle(pool: readonly SongSummary[], source: QueueSource) {
    const playable = pool.filter((s) => s.hasAudio);
    if (playable.length === 0) return;
    setPending(source.label);
    try {
      const bySlug = new Map(playable.map((s) => [s.slug, s]));
      const slugs = drawShuffle(playable.map((s) => s.slug), bySinger, prefs, SHUFFLE_LENGTH);
      const picked = slugs.map((s) => bySlug.get(s)).filter((s): s is SongSummary => Boolean(s));
      const items = await buildQueueItems(picked, prefs, performerMap);
      if (items.length === 0) return;
      playQueue(items, source);
      onStarted(items[0]!.songSlug);
    } finally {
      setPending(null);
    }
  }

  return { shuffle, pending, ready: byPerformer.status !== "loading", bySinger };
}
