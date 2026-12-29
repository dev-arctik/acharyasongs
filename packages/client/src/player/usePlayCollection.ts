// packages/client/src/player/usePlayCollection.ts
// "Play this whole thing" — a book, an acarya's works, a singer's songs, your saved songs — behind whatever button each app draws.
// The whole collection plays, not a capped slice: the first batch starts at once and the rest is appended behind it while the listener is already hearing the first song.

import { useState } from "react";

import { orderCollection, performersBySong, type Performer, type QueueSource, type SongSummary } from "@acharyasongs/core";

import { loadSongsByPerformer } from "../data/corpus";
import { useListener } from "../listener/ListenerProvider";
import { QUEUE_BATCH, buildQueueItems } from "./buildQueue";
import { usePlayer } from "./PlayerProvider";

export interface PlayCollectionOptions {
  songs: readonly SongSummary[];
  source: QueueSource;
  performers: ReadonlyMap<string, Performer>;
  /** On a singer's page, their own voice wins over the listener's usual preference. */
  preferPerformerId?: string;
  /**
   * "favourites" plays saved songs first, then the ones the listener is most likely to want (core orderCollection).
   * "as-is" keeps the collection's own order — a songbook is read in sequence, and reordering it would lose that.
   */
  order?: "favourites" | "as-is";
}

export interface PlayCollection {
  start: () => Promise<void>;
  /** True until the first song is ready to play. */
  busy: boolean;
  /** False when nothing in the collection has a recording, so the button should not be shown. */
  canPlay: boolean;
}

export function usePlayCollection({ songs, source, performers, preferPerformerId, order = "favourites" }: PlayCollectionOptions): PlayCollection {
  const { prefs, state } = useListener();
  const { playQueue, extendQueue, isQueueFrom } = usePlayer();
  const [busy, setBusy] = useState(false);

  async function ordered(): Promise<SongSummary[]> {
    if (order === "as-is") return songs.filter((s) => s.hasAudio);
    // Ordering needs who sings what. If that index cannot load, the collection's own order still plays rather than nothing.
    const byPerformer = await loadSongsByPerformer().catch(() => ({}));
    return orderCollection(songs, {
      prefs,
      likedSlugs: state.likedSongSlugs,
      performersBySlug: performersBySong(byPerformer),
      preferPerformerId,
    });
  }

  async function start() {
    setBusy(true);
    try {
      const list = await ordered();
      const build = (batch: readonly SongSummary[]) => buildQueueItems(batch, prefs, performers, { preferPerformerId });

      const first = await build(list.slice(0, QUEUE_BATCH));
      if (first.length === 0) return;
      // A fresh object per press: its identity is what ties later batches to this Play all and not to a later one with the same name.
      const thisPlay: QueueSource = { ...source };
      playQueue(first, thisPlay);
      setBusy(false);

      // Stop loading once the listener has moved on. The queue only reads as ours after React renders, so stop only after it has been seen as ours and then lost; extendQueue refuses a stale batch either way.
      let seenOurs = false;
      for (let i = QUEUE_BATCH; i < list.length; i += QUEUE_BATCH) {
        const more = await build(list.slice(i, i + QUEUE_BATCH));
        if (isQueueFrom(thisPlay)) seenOurs = true;
        else if (seenOurs) return;
        extendQueue(more, thisPlay);
      }
    } finally {
      setBusy(false);
    }
  }

  return { start, busy, canPlay: songs.some((s) => s.hasAudio) };
}
