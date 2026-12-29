// packages/core/src/queue.ts
// The play queue and its transitions. Pure — no React, no audio element — so the same rules
// drive the web app and the future mobile one, and every edge case is testable.
//
// A queue here holds SONGS, each already resolved to one recording. That is what makes the
// "no auto-advance" rule from the player consistent rather than contradictory: reaching the end
// of a track moves to the next composition, never to a second performance of the same one.

import type { Recording } from "./types.js";
import type { SongTheme } from "./themes.js";

export type RepeatMode = "off" | "all" | "one";

/** Where a queue came from, so the player can say "Playing from Gitavali" rather than nothing. */
export interface QueueSource {
  kind: "book" | "singer" | "acarya" | "saved" | "playlist" | "songs" | "shuffle" | "song" | "mix" | "collection";
  label: string;
  /** Tells apart two of the same kind and name, such as two playlists called "Morning". */
  id?: string;
}

const SOURCE_WORD: Record<QueueSource["kind"], string> = {
  book: "songbook",
  singer: "singer",
  acarya: "acarya",
  saved: "your saved songs",
  shuffle: "shuffle",
  playlist: "playlist",
  songs: "all songs",
  song: "this song",
  mix: "your mix",
  collection: "collection",
};

/** "Playing from songbook" and, where it adds something, which one. */
export function describeSource(source: QueueSource): { from: string; name: string | null } {
  return { from: `Playing from ${SOURCE_WORD[source.kind]}`, name: ["shuffle", "saved", "songs", "mix"].includes(source.kind) ? null : source.label };
}

/** Whether two sources are the same collection, so its page can show Pause while it plays. An id settles it alone, because a playlist can be renamed while it plays. */
export const sameSource = (a: QueueSource | null, b: QueueSource | null): boolean =>
  a !== null && b !== null && a.kind === b.kind && a.id === b.id && (a.id !== undefined || a.label === b.label);

export interface QueueItem {
  songSlug: string;
  songTitle: string;
  bookName: string | null;
  recording: Recording;
  /** Carried so the player and queue can show the song's artwork without refetching it. */
  theme?: SongTheme;
  /** Where the song stands in the collection it was played from, so a queue that began shuffled can still be put back in order. */
  place?: number;
}

export interface Queue {
  /** The play order. Under shuffle this is the shuffled order, not the built order. */
  items: QueueItem[];
  /** -1 when nothing is loaded. */
  index: number;
  repeat: RepeatMode;
  shuffled: boolean;
  /** The order the queue was built in, kept so turning shuffle off can restore it. */
  ordered: QueueItem[] | null;
  source: QueueSource | null;
}

export function emptyQueue(): Queue {
  return { items: [], index: -1, repeat: "off", shuffled: false, ordered: null, source: null };
}

export function queueCurrent(q: Queue): QueueItem | null {
  return q.index >= 0 && q.index < q.items.length ? q.items[q.index]! : null;
}

export function queueUpNext(q: Queue): QueueItem[] {
  return q.index < 0 ? [] : q.items.slice(q.index + 1);
}

export function startQueue(
  items: QueueItem[],
  source: QueueSource | null,
  repeat: RepeatMode = "off",
  startAt = 0,
  /** The items are already in shuffled order; turning shuffle off then restores the collection's own. */
  shuffled = false,
): Queue {
  return {
    items,
    index: items.length === 0 ? -1 : Math.min(Math.max(startAt, 0), items.length - 1),
    repeat,
    shuffled,
    ordered: shuffled ? insertByPlace([], items) : null,
    source,
  };
}

/** Each item goes before the first one that stands later in the collection. An item with no place was added by hand, so it stays where it is. */
function insertByPlace(list: readonly QueueItem[], items: readonly QueueItem[]): QueueItem[] {
  const out = [...list];
  for (const item of items) {
    const { place } = item;
    const at = place === undefined ? -1 : out.findIndex((o) => o.place !== undefined && o.place > place);
    out.splice(at < 0 ? out.length : at, 0, item);
  }
  return out;
}

/** Fisher-Yates: every arrangement equally likely. Sorting by a random comparator is the common shortcut and it is biased. */
export function shuffled<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * Turns shuffle on or off.
 *
 * Shuffling only reorders what is still ahead — the track playing keeps playing, and what you
 * have already heard stays where it was. Reshuffling the whole list under the listener would
 * make the control feel like it restarted the queue.
 *
 * The built order is kept so turning shuffle off restores it rather than leaving the queue in
 * whatever arrangement the shuffle happened to produce, which is the behaviour listeners expect
 * and the reason a boolean alone is not enough state.
 */
export function setShuffle(q: Queue, on: boolean, random: () => number = Math.random): Queue {
  if (on === q.shuffled || q.items.length === 0) return { ...q, shuffled: on };

  if (on) {
    const played = q.items.slice(0, q.index + 1);
    const rest = shuffled(q.items.slice(q.index + 1), random);
    return { ...q, shuffled: true, ordered: q.ordered ?? q.items, items: [...played, ...rest] };
  }

  const ordered = q.ordered ?? q.items;
  const current = queueCurrent(q);
  // Matched by the entry itself, not its recording id, so a queue holding the same recording twice returns to the right one (S2).
  const index = current ? ordered.indexOf(current) : -1;
  return { ...q, shuffled: false, ordered: null, items: ordered, index: index >= 0 ? index : Math.min(q.index, ordered.length - 1) };
}

/**
 * Under shuffle, `ordered` is the order that turning shuffle off restores, so every edit must reach it too.
 * Otherwise a removed song comes back on unshuffle, an added one vanishes, and the song playing can switch (B10).
 */
function withOrdered(q: Queue, edit: (ordered: QueueItem[]) => QueueItem[]): QueueItem[] | null {
  return q.shuffled && q.ordered ? edit([...q.ordered]) : q.ordered;
}

/**
 * What to play when the current track ends, or when the listener presses next.
 *
 * `auto` distinguishes the two: repeat-one replays the same track when a track ENDS, which is
 * the point of the mode, but pressing next must still move on — otherwise the button appears
 * broken. Conflating them is the usual bug in this feature.
 */
export function advanceQueue(q: Queue, auto = false): Queue {
  if (q.items.length === 0) return q;
  if (auto && q.repeat === "one") return q;

  const next = q.index + 1;
  if (next < q.items.length) return { ...q, index: next };
  if (q.repeat === "all") return { ...q, index: 0 };
  // Off the end with repeat off: hold on the last track rather than clearing, so the player bar
  // keeps showing what was playing and can be restarted.
  return auto ? { ...q, index: q.items.length - 1 } : q;
}

/**
 * The player's two "move on" moments, with whether audio should (re)start. The flag matters because the next track can be the SAME recording: a one-song queue on repeat, or repeat-one.
 * A player that only starts audio when the URL changes would sit silent in exactly those cases, so it must act on `play`, not on the URL.
 */
export interface QueueStep {
  queue: Queue;
  play: boolean;
}

/** A track finished on its own. Only an exhausted queue with repeat off stops. */
export function endTrack(q: Queue): QueueStep {
  if (q.items.length === 0) return { queue: q, play: false };
  if (q.repeat === "one") return { queue: q, play: true };
  if (q.index + 1 < q.items.length) return { queue: { ...q, index: q.index + 1 }, play: true };
  if (q.repeat === "all") return { queue: { ...q, index: 0 }, play: true };
  return { queue: q, play: false };
}

/** The listener pressed next. Plays whenever the queue moved, including wrapping a one-song queue back to its start. */
export function skipNext(q: Queue): QueueStep {
  const queue = advanceQueue(q, false);
  return { queue, play: queue !== q };
}

export function hasNext(q: Queue): boolean {
  if (q.items.length === 0) return false;
  return q.repeat === "all" || q.index + 1 < q.items.length;
}

/**
 * Previous behaves the way every player does: past a few seconds in, it restarts the current
 * track rather than skipping back. Listeners reach for it to hear something again far more often
 * than to leave, and a pure index decrement makes the control feel twitchy.
 */
export const RESTART_THRESHOLD_SEC = 3;

export function previousQueue(q: Queue, positionSec: number): { queue: Queue; restart: boolean } {
  if (q.items.length === 0) return { queue: q, restart: false };
  if (positionSec > RESTART_THRESHOLD_SEC) return { queue: q, restart: true };
  if (q.index > 0) return { queue: { ...q, index: q.index - 1 }, restart: false };
  if (q.repeat === "all") return { queue: { ...q, index: q.items.length - 1 }, restart: false };
  return { queue: q, restart: true };
}

export function jumpTo(q: Queue, index: number): Queue {
  if (index < 0 || index >= q.items.length) return q;
  return { ...q, index };
}

/** Hear the song that is playing in another voice, and leave the rest of the queue as it was. */
export function switchVoice(q: Queue, recording: Recording): Queue {
  const current = queueCurrent(q);
  if (!current || current.recording.id === recording.id) return q;
  const swap = (item: QueueItem): QueueItem => (item === current ? changed : item);
  const changed: QueueItem = { ...current, recording };
  return { ...q, items: q.items.map(swap), ordered: q.ordered?.map(swap) ?? null };
}

/** Insert directly after the current track. The listener means "this one, then back to normal". */
export function playNext(q: Queue, item: QueueItem): Queue {
  if (q.items.length === 0) return startQueue([item], q.source, q.repeat);
  const items = [...q.items];
  items.splice(q.index + 1, 0, item);
  const current = queueCurrent(q);
  // In the built order it also goes straight after the song playing, so unshuffling keeps "this one next".
  const ordered = withOrdered(q, (o) => {
    o.splice(current ? o.indexOf(current) + 1 : o.length, 0, item);
    return o;
  });
  return { ...q, items, ordered };
}

export function addToQueue(q: Queue, item: QueueItem): Queue {
  if (q.items.length === 0) return startQueue([item], q.source, q.repeat);
  return { ...q, items: [...q.items, item], ordered: withOrdered(q, (o) => [...o, item]) };
}

/**
 * Appends the next batch of a collection that is still being built, so "Play all" can start at once and keep loading the rest.
 * Only while the queue is still the one that batch belongs to: `source` is compared by identity, so after the listener starts something else a late batch is dropped instead of leaking into the new queue.
 * Under shuffle the batch is scattered through what is still ahead, as if it had been there when shuffle was pressed; the built order simply grows at the end.
 */
export function extendQueue(q: Queue, items: readonly QueueItem[], source: QueueSource, random: () => number = Math.random): Queue {
  if (items.length === 0 || q.source !== source || q.items.length === 0) return q;
  if (!q.shuffled) {
    // Usually this only appends. A queue that began shuffled and was put back in order needs its later songs in their own places.
    const current = queueCurrent(q);
    const next = insertByPlace(q.items, items);
    return { ...q, items: next, index: current ? next.indexOf(current) : q.index };
  }
  const next = [...q.items];
  for (const item of items) {
    const at = q.index + 1 + Math.floor(random() * (next.length - q.index));
    next.splice(at, 0, item);
  }
  return { ...q, items: next, ordered: withOrdered(q, (o) => insertByPlace(o, items)) };
}

/** Removing the track that is playing moves to whatever slides into its place. */
export function removeAt(q: Queue, index: number): Queue {
  if (index < 0 || index >= q.items.length) return q;
  const removed = q.items[index]!;
  const items = q.items.filter((_, i) => i !== index);
  if (items.length === 0) return emptyQueue();
  const ordered = withOrdered(q, (o) => {
    const at = o.indexOf(removed);
    if (at >= 0) o.splice(at, 1);
    return o;
  });
  let next = q.index;
  if (index < q.index) next = q.index - 1;
  else if (index === q.index) next = Math.min(q.index, items.length - 1);
  return { ...q, items, index: next, ordered };
}

/** Reorder, keeping the playing track playing wherever it lands. */
export function moveItem(q: Queue, from: number, to: number): Queue {
  if (from === to || from < 0 || to < 0 || from >= q.items.length || to >= q.items.length) return q;
  const items = [...q.items];
  const [moved] = items.splice(from, 1);
  items.splice(to, 0, moved!);

  let index = q.index;
  if (from === q.index) index = to;
  else if (from < q.index && to >= q.index) index = q.index - 1;
  else if (from > q.index && to <= q.index) index = q.index + 1;
  return { ...q, items, index };
}

export function cycleRepeat(mode: RepeatMode): RepeatMode {
  // off -> all -> one -> off. "All" before "one" because looping a set is the commoner intent;
  // repeating a single bhajan is deliberate and sits one step further.
  return mode === "off" ? "all" : mode === "all" ? "one" : "off";
}

/** Sleep timer choices. Shared so web and mobile offer the same set. */
export const SLEEP_MINUTES = [5, 10, 15, 30, 45, 60] as const;
export type SleepOption = (typeof SLEEP_MINUTES)[number] | "end-of-track";
