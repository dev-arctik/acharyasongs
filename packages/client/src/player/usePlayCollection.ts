// packages/client/src/player/usePlayCollection.ts
// "Play this whole thing" — a playlist, a singer's songs, an acarya's works, your saved songs — behind whatever button or row each app draws.
// The whole collection plays, not a capped slice: the first batch starts at once and the rest is appended behind it while the listener is already hearing the first song.

import { useState } from "react";

import { isMixable, orderCollection, performersBySong, sameSource, shuffleCollection, type Performer, type QueueItem, type QueueSource, type Recording, type SongSummary } from "@acharyasongs/core";

import { loadSongsByPerformer } from "../data/corpus";
import { useListener } from "../listener/ListenerProvider";
import { QUEUE_BATCH, buildQueueItems } from "./buildQueue";
import { usePlayer } from "./PlayerProvider";

/** How far a mix runs. A long evening of listening, without fetching the whole collection behind one tapped song. */
const MIX_LENGTH = 60;

export interface PlayCollectionOptions {
  songs: readonly SongSummary[];
  source: QueueSource;
  performers: ReadonlyMap<string, Performer>;
  /** On a singer's page, their own voice wins over the listener's usual preference. */
  preferPerformerId?: string;
  /**
   * "favourites" plays saved songs first, then the ones the listener is most likely to want (core orderCollection).
   * "as-is" keeps the order on screen, so what plays next is the row below.
   * "mix" is for one song picked out of a search: it plays, and music the listener is likely to enjoy carries on after it.
   */
  order?: "favourites" | "as-is" | "mix";
}

export interface PlayCollection {
  /** `fromSlug` starts at that song. With shuffle on, it plays first and the rest follow shuffled. `voice` is the recording to hear it in. */
  start: (fromSlug?: string, voice?: Recording) => Promise<void>;
  /** The main button: pauses and resumes when this collection is already the one playing, and starts it otherwise. */
  press: () => void;
  /** True until the first song is ready to play. */
  busy: boolean;
  /** False when nothing in the collection has a recording, so the button should not be shown. */
  canPlay: boolean;
  /** This collection is what is sounding now. */
  playing: boolean;
}

export function usePlayCollection({ songs, source, performers, preferPerformerId, order = "favourites" }: PlayCollectionOptions): PlayCollection {
  const { prefs, state } = useListener();
  const { queue, status, toggle, playQueue, extendQueue, isQueueFrom } = usePlayer();
  const [busy, setBusy] = useState(false);
  const isOurs = sameSource(queue.source, source);

  /** The songs in the order to play them, and where each stands in the collection, so turning shuffle off can put them back. */
  async function sequence(from?: string): Promise<{ list: SongSummary[]; places: ReadonlyMap<string, number> }> {
    // Ordering needs who sings what. If that index cannot load, the collection's own order still plays rather than nothing.
    const byPerformer = await loadSongsByPerformer().catch(() => ({}));
    const collection = order === "favourites"
      ? orderCollection(songs, { prefs, likedSlugs: state.likedSongSlugs, performersBySlug: performersBySong(byPerformer), preferPerformerId }).filter((s) => s.hasAudio)
      : songs.filter((s) => s.hasAudio && (order === "as-is" || isMixable(s) || s.slug === from));
    const bySlug = new Map(collection.map((s) => [s.slug, s]));
    const first = from !== undefined && bySlug.has(from) ? from : undefined;
    const drawn = () => shuffleCollection([...bySlug.keys()], byPerformer, prefs, first).map((slug) => bySlug.get(slug)!);

    if (order === "mix") return { list: drawn().slice(0, MIX_LENGTH), places: new Map() };
    const places = new Map(collection.map((s, i) => [s.slug, i]));
    if (queue.shuffled) return { list: drawn(), places };
    return { list: first === undefined ? collection : collection.slice(places.get(first)), places };
  }

  async function start(fromSlug?: string, voice?: Recording) {
    setBusy(true);
    try {
      const { list, places } = await sequence(fromSlug);
      const build = async (batch: readonly SongSummary[]): Promise<QueueItem[]> =>
        (await buildQueueItems(batch, prefs, performers, { preferPerformerId })).map((item) => ({ ...item, place: places.get(item.songSlug) }));

      // A tapped song should sound at once, so it does not wait for the nineteen behind it.
      const lead = fromSlug === undefined ? QUEUE_BATCH : 1;
      const first = await build(list.slice(0, lead));
      if (first.length === 0) return;
      if (voice) first[0] = { ...first[0]!, recording: voice };
      // A fresh object per press: its identity is what ties later batches to this Play all and not to a later one with the same name.
      const thisPlay: QueueSource = { ...source };
      playQueue(first, thisPlay);
      setBusy(false);

      // Stop loading once the listener has moved on. The queue only reads as ours after React renders, so stop only after it has been seen as ours and then lost; extendQueue refuses a stale batch either way.
      let seenOurs = false;
      for (let i = lead; i < list.length; i += QUEUE_BATCH) {
        const more = await build(list.slice(i, i + QUEUE_BATCH));
        if (isQueueFrom(thisPlay)) seenOurs = true;
        else if (seenOurs) return;
        extendQueue(more, thisPlay);
      }
    } finally {
      setBusy(false);
    }
  }

  return {
    start,
    press: () => (isOurs ? toggle() : void start()),
    busy,
    canPlay: songs.some((s) => s.hasAudio),
    playing: isOurs && status === "playing",
  };
}
