// packages/core/src/queue.test.ts
// Queue transitions, including the two that are usually wrong: repeat-one must not break the
// next button, and previous must restart rather than skip once you are into a track.

import { describe, expect, it } from "vitest";

import {
  addToQueue, advanceQueue, cycleRepeat, emptyQueue, endTrack, extendQueue, hasNext, jumpTo, moveItem,
  playNext, previousQueue, queueCurrent, queueUpNext, removeAt, sameSource, setShuffle, skipNext, startQueue, switchVoice,
  type Queue, type QueueItem,
} from "./queue.js";
import type { Recording } from "./types.js";

const rec = (id: string): Recording => ({
  id, performerId: "p", performerName: "P", url: `${id}.mp3`, source: "idt", durationSec: null,
});
const item = (slug: string): QueueItem => ({ songSlug: slug, songTitle: slug, bookName: null, recording: rec(slug) });
const q3 = () => startQueue([item("a"), item("b"), item("c")], { kind: "book", label: "Gitavali" });

describe("queue basics", () => {
  it("starts empty with nothing current", () => {
    expect(queueCurrent(emptyQueue())).toBeNull();
  });

  it("exposes what is coming, not what has passed", () => {
    const q = jumpTo(q3(), 1);
    expect(queueUpNext(q).map((i) => i.songSlug)).toEqual(["c"]);
  });

  it("remembers where it came from", () => {
    expect(q3().source?.label).toBe("Gitavali");
  });
});

describe("advanceQueue", () => {
  it("moves to the next track", () => {
    expect(queueCurrent(advanceQueue(q3()))!.songSlug).toBe("b");
  });

  it("holds on the last track at the end when repeat is off", () => {
    const end = jumpTo(q3(), 2);
    expect(queueCurrent(advanceQueue(end, true))!.songSlug).toBe("c");
    expect(hasNext(end)).toBe(false);
  });

  it("wraps when repeat is all", () => {
    const end = { ...jumpTo(q3(), 2), repeat: "all" as const };
    expect(queueCurrent(advanceQueue(end, true))!.songSlug).toBe("a");
    expect(hasNext(end)).toBe(true);
  });

  it("replays the same track when a track ENDS under repeat-one", () => {
    const q = { ...q3(), repeat: "one" as const };
    expect(queueCurrent(advanceQueue(q, true))!.songSlug).toBe("a");
  });

  it("still moves on when the listener presses next under repeat-one", () => {
    // The usual bug in this feature: conflating "track ended" with "user pressed next"
    // leaves the next button looking broken.
    const q = { ...q3(), repeat: "one" as const };
    expect(queueCurrent(advanceQueue(q, false))!.songSlug).toBe("b");
  });
});

describe("previousQueue", () => {
  it("restarts the current track once you are a few seconds in", () => {
    const { queue, restart } = previousQueue(jumpTo(q3(), 1), 10);
    expect(restart).toBe(true);
    expect(queueCurrent(queue)!.songSlug).toBe("b");
  });

  it("goes back a track near the start", () => {
    const { queue, restart } = previousQueue(jumpTo(q3(), 1), 1);
    expect(restart).toBe(false);
    expect(queueCurrent(queue)!.songSlug).toBe("a");
  });

  it("restarts rather than falling off the front", () => {
    expect(previousQueue(q3(), 0).restart).toBe(true);
  });

  it("wraps to the end under repeat all", () => {
    const { queue } = previousQueue({ ...q3(), repeat: "all" }, 0);
    expect(queueCurrent(queue)!.songSlug).toBe("c");
  });
});

describe("editing", () => {
  it("playNext lands directly after the current track", () => {
    const q = playNext(jumpTo(q3(), 0), item("x"));
    expect(q.items.map((i) => i.songSlug)).toEqual(["a", "x", "b", "c"]);
  });

  it("addToQueue lands at the end", () => {
    expect(addToQueue(q3(), item("x")).items.at(-1)!.songSlug).toBe("x");
  });

  it("removing an earlier track keeps the same one playing", () => {
    const q = removeAt(jumpTo(q3(), 2), 0);
    expect(queueCurrent(q)!.songSlug).toBe("c");
  });

  it("removing the playing track plays whatever slides into its place", () => {
    const q = removeAt(jumpTo(q3(), 1), 1);
    expect(queueCurrent(q)!.songSlug).toBe("c");
  });

  it("removing the last remaining track empties the queue", () => {
    expect(removeAt(startQueue([item("a")], null), 0).index).toBe(-1);
  });

  it("moving the playing track keeps it playing", () => {
    const q = moveItem(jumpTo(q3(), 0), 0, 2);
    expect(queueCurrent(q)!.songSlug).toBe("a");
    expect(q.items.map((i) => i.songSlug)).toEqual(["b", "c", "a"]);
  });

  it("moving another track past the playing one keeps the right track playing", () => {
    const q = moveItem(jumpTo(q3(), 1), 0, 2);
    expect(queueCurrent(q)!.songSlug).toBe("b");
  });
});

describe("cycleRepeat", () => {
  it("goes off, all, one, off", () => {
    expect(cycleRepeat("off")).toBe("all");
    expect(cycleRepeat("all")).toBe("one");
    expect(cycleRepeat("one")).toBe("off");
  });
});

describe("setShuffle", () => {
  const q5 = () => startQueue(["a", "b", "c", "d", "e"].map(item), null);
  // Deterministic "random" so the arrangement is fixed and the test is not flaky.
  const seeded = () => { let n = 0; const vals = [0.7, 0.2, 0.9, 0.4, 0.1]; return () => vals[n++ % vals.length]!; };

  it("keeps the track that is playing playing", () => {
    const q = setShuffle(jumpTo(q5(), 1), true, seeded());
    expect(queueCurrent(q)!.songSlug).toBe("b");
  });

  it("leaves what has already been heard where it was", () => {
    const q = setShuffle(jumpTo(q5(), 2), true, seeded());
    expect(q.items.slice(0, 3).map((i) => i.songSlug)).toEqual(["a", "b", "c"]);
  });

  it("reorders only what is still ahead", () => {
    const q = setShuffle(jumpTo(q5(), 1), true, seeded());
    expect(q.items.slice(2).map((i) => i.songSlug).sort()).toEqual(["c", "d", "e"]);
  });

  it("restores the built order when turned off, and follows the current track to it", () => {
    const shuffled = setShuffle(jumpTo(q5(), 0), true, seeded());
    const moved = jumpTo(shuffled, 3);
    const playing = queueCurrent(moved)!.songSlug;
    const off = setShuffle(moved, false);
    expect(off.items.map((i) => i.songSlug)).toEqual(["a", "b", "c", "d", "e"]);
    expect(queueCurrent(off)!.songSlug).toBe(playing);
  });

  it("is a no-op on an empty queue but still records the flag", () => {
    expect(setShuffle(emptyQueue(), true).shuffled).toBe(true);
  });
});

describe("endTrack and skipNext (B8: the next track can be the same recording)", () => {
  const one = () => startQueue([item("a")], { kind: "song", label: "a" });

  it("loops a one-song queue on repeat-all instead of stopping", () => {
    const step = endTrack({ ...one(), repeat: "all" });
    expect(step.play).toBe(true);
    expect(queueCurrent(step.queue)!.songSlug).toBe("a");
  });

  it("replays the same track on repeat-one", () => {
    expect(endTrack({ ...q3(), repeat: "one" })).toMatchObject({ play: true });
  });

  it("moves on to the next song", () => {
    const step = endTrack(q3());
    expect(step.play).toBe(true);
    expect(queueCurrent(step.queue)!.songSlug).toBe("b");
  });

  it("stops at the end of the queue with repeat off", () => {
    expect(endTrack(jumpTo(q3(), 2)).play).toBe(false);
  });

  it("restarts a one-song queue on repeat-all when next is pressed", () => {
    expect(skipNext({ ...one(), repeat: "all" }).play).toBe(true);
  });

  it("does nothing when next is pressed at the end with repeat off", () => {
    const q = jumpTo(q3(), 2);
    expect(skipNext(q)).toEqual({ queue: q, play: false });
  });
});

describe("editing a shuffled queue (B10, S2)", () => {
  // A fixed "random" makes the shuffle deterministic: always swap with index 0.
  const shuffled = () => setShuffle(q3(), true, () => 0);
  const slugs = (q: ReturnType<typeof q3>) => q.items.map((i) => i.songSlug);

  it("keeps a removed song removed after shuffle is turned off", () => {
    const q = shuffled();
    const upNext = q.index + 1;
    const removedSlug = q.items[upNext]!.songSlug;
    const off = setShuffle(removeAt(q, upNext), false);
    expect(slugs(off)).not.toContain(removedSlug);
    expect(off.items).toHaveLength(2);
  });

  it("keeps songs added while shuffled, and the song playing stays the song playing", () => {
    let q = shuffled();
    q = playNext(q, item("y"));
    q = addToQueue(q, item("x"));
    q = jumpTo(q, q.items.findIndex((i) => i.songSlug === "y"));
    const off = setShuffle(q, false);
    expect(slugs(off)).toEqual(["a", "y", "b", "c", "x"]);
    expect(queueCurrent(off)!.songSlug).toBe("y");
  });

  it("restores the right position when the same recording is queued twice", () => {
    const twice = startQueue([item("a"), item("b"), item("a")], null);
    const at2 = jumpTo(twice, 2);
    const off = setShuffle(setShuffle(at2, true, () => 0), false);
    expect(off.index).toBe(2);
  });
});

describe("a queue that starts shuffled", () => {
  const at = (slug: string, place: number): QueueItem => ({ ...item(slug), place });
  const source = { kind: "playlist", label: "Mine" } as const;
  const slugs = (q: Queue) => q.items.map((i) => i.songSlug);

  it("goes back to the collection's own order when shuffle is turned off, still on the song playing", () => {
    const q = setShuffle(startQueue([at("c", 2), at("a", 0), at("b", 1)], source, "off", 0, true), false);
    expect(slugs(q)).toEqual(["a", "b", "c"]);
    expect(q.index).toBe(2);
  });

  it("puts songs that load later in their own places, whether shuffle is still on or not", () => {
    const q = startQueue([at("c", 2), at("a", 0)], source, "off", 0, true);
    const later = [at("d", 3), at("b", 1)];
    expect(slugs(setShuffle(extendQueue(q, later, source), false))).toEqual(["a", "b", "c", "d"]);
    const off = extendQueue(setShuffle(q, false), later, source);
    expect(slugs(off)).toEqual(["a", "b", "c", "d"]);
    expect(queueCurrent(off)!.songSlug).toBe("c");
  });

  it("knows the same collection again, and tells two of one name apart", () => {
    expect(sameSource({ ...source, id: "1" }, { ...source, id: "1" })).toBe(true);
    expect(sameSource({ ...source, id: "1" }, { ...source, id: "2" })).toBe(false);
    expect(sameSource({ ...source, id: "1" }, { ...source, id: "1", label: "Renamed" })).toBe(true);
    expect(sameSource(null, source)).toBe(false);
  });
});

describe("switchVoice", () => {
  it("changes who sings the current song and nothing else, shuffled or not", () => {
    const q = setShuffle(jumpTo(q3(), 1), true, () => 0);
    const other = switchVoice(q, rec("b2"));
    expect(queueCurrent(other)!.recording.id).toBe("b2");
    expect(other.items.map((i) => i.songSlug)).toEqual(q.items.map((i) => i.songSlug));
    expect(queueCurrent(setShuffle(other, false))!.recording.id).toBe("b2");
  });
});

describe("extendQueue (Play all keeps loading)", () => {
  it("appends a batch to the queue it was built for", () => {
    const q = q3();
    expect(extendQueue(q, [item("d"), item("e")], q.source!).items.map((i) => i.songSlug)).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("drops a late batch once the listener has started something else", () => {
    const old = q3();
    const now = startQueue([item("x")], { kind: "song", label: "X" });
    expect(extendQueue(now, [item("d")], old.source!)).toBe(now);
  });

  it("treats a source with the same words as a different queue, because it is a different Play all", () => {
    const q = q3();
    expect(extendQueue(q, [item("d")], { kind: "book", label: "Gitavali" })).toBe(q);
  });

  it("scatters a batch through what is still ahead under shuffle, and grows the built order at the end", () => {
    let q = jumpTo(q3(), 1);
    q = setShuffle(q, true, () => 0);
    const extended = extendQueue(q, [item("d")], q.source!, () => 0);
    expect(extended.items.slice(0, 2).map((i) => i.songSlug)).toEqual(q.items.slice(0, 2).map((i) => i.songSlug));
    expect(extended.items.map((i) => i.songSlug)).toContain("d");
    expect(setShuffle(extended, false).items.map((i) => i.songSlug)).toEqual(["a", "b", "c", "d"]);
  });
});
