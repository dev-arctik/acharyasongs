// packages/core/src/ordering.test.ts
// Locks down the preference ranking: an explicit follow must always beat accumulated
// implicit signals, and ordering must be stable for identical inputs.

import { describe, expect, it } from "vitest";

import { anotherVoice, derivePrefs, explainRank, favouredPerformers, orderCollection, savedPerformerCounts, orderRecordings, pickRecording, pickShuffleSlug, rankRecordings } from "./ordering.js";
import { performer as perf, songSummary } from "./test-fixtures.js";
import { emptyPrefs, type Performer, type Recording } from "./types.js";

function rec(performer: string, i = 0): Recording {
  return {
    id: `song--${performer}--${i}`,
    performerId: performer,
    performerName: performer.replace(/-/g, " "),
    url: `https://example.test/${performer}-${i}.mp3`,
    source: "idt",
    durationSec: null,
  };
}

const radhanath = rec("radhanath-swami");
const sivarama = rec("sivarama-prabhu");
const agnidev = rec("agnidev-prabhu");
const all = [radhanath, sivarama, agnidev];

describe("orderRecordings", () => {
  it("leaves order stable when nothing is known about the listener", () => {
    const a = orderRecordings(all, emptyPrefs());
    const b = orderRecordings([...all].reverse(), emptyPrefs());
    expect(a.map((r) => r.id)).toEqual(b.map((r) => r.id));
  });

  it("puts a followed performer first", () => {
    const prefs = { ...emptyPrefs(), followedPerformerIds: ["agnidev-prabhu"] };
    expect(orderRecordings(all, prefs)[0]!.performerId).toBe("agnidev-prabhu");
  });

  it("lets an explicit follow beat heavy implicit signals", () => {
    const prefs = {
      ...emptyPrefs(),
      followedPerformerIds: ["agnidev-prabhu"],
      playlistPerformerCounts: { "radhanath-swami": 50 },
      listenScores: { "radhanath-swami": 500 },
      recentPerformerIds: ["radhanath-swami"],
    };
    expect(orderRecordings(all, prefs)[0]!.performerId).toBe("agnidev-prabhu");
  });

  it("ranks a saved song above a run of listens", () => {
    const prefs = {
      ...emptyPrefs(),
      playlistPerformerCounts: { "sivarama-prabhu": 2 },
      listenScores: { "radhanath-swami": 9 },
    };
    expect(orderRecordings(all, prefs)[0]!.performerId).toBe("sivarama-prabhu");
  });

  it("saturates implicit signals so one obsession cannot dominate forever", () => {
    const modest = { ...emptyPrefs(), listenScores: { "radhanath-swami": 10 } };
    const extreme = { ...emptyPrefs(), listenScores: { "radhanath-swami": 10_000 } };
    const score = (p: typeof modest) =>
      rankRecordings(all, p).find((r) => r.recording.performerId === "radhanath-swami")!.score;
    expect(score(modest)).toBe(score(extreme));
  });

  it("breaks ties on how widely a performer is represented", () => {
    const performers = new Map<string, Performer>([
      ["agnidev-prabhu", perf({ id: "agnidev-prabhu", name: "Agnidev", recordingCount: 29 })],
      ["sivarama-prabhu", perf({ id: "sivarama-prabhu", name: "Sivarama", recordingCount: 70 })],
      ["radhanath-swami", perf({ id: "radhanath-swami", name: "Radhanath", recordingCount: 44 })],
    ]);
    expect(orderRecordings(all, emptyPrefs(), { performers })[0]!.performerId).toBe("sivarama-prabhu");
  });

  it("returns null rather than inventing a pick when a song has no recordings", () => {
    expect(pickRecording([], emptyPrefs())).toBeNull();
  });

  it("gives no explanation when nothing is known, rather than a fabricated one", () => {
    const [top] = rankRecordings(all, emptyPrefs());
    expect(explainRank(top!)).toBeNull();
  });

  it("explains a follow in the listener's own terms", () => {
    const prefs = { ...emptyPrefs(), followedPerformerIds: ["radhanath-swami"] };
    const [top] = rankRecordings(all, prefs);
    expect(explainRank(top!)).toBe("First because you follow radhanath swami");
  });
});

describe("derivePrefs", () => {
  it("counts a performer once per playlist song, not once per recording", () => {
    const prefs = derivePrefs({
      playlistSongRecordings: [
        [rec("radhanath-swami", 0), rec("radhanath-swami", 1), rec("radhanath-swami", 2)],
        [rec("sivarama-prabhu", 0)],
      ],
    });
    expect(prefs.playlistPerformerCounts["radhanath-swami"]).toBe(1);
    expect(prefs.playlistPerformerCounts["sivarama-prabhu"]).toBe(1);
  });
});

describe("savedPerformerCounts (B14)", () => {
  it("drops to nothing once the song is unsaved, whatever list it was saved with", () => {
    const performers = { "jaya-radha-madhava": ["a", "b", "c"] };
    expect(savedPerformerCounts(["jaya-radha-madhava"], performers)).toEqual({ a: 1, b: 1, c: 1 });
    expect(savedPerformerCounts([], performers)).toEqual({});
  });

  it("counts each performer once per saved song", () => {
    expect(savedPerformerCounts(["x", "y"], { x: ["a", "a", "b"], y: ["a"] })).toEqual({ a: 2, b: 1 });
  });

  it("ignores saved songs whose performers were never recorded", () => {
    expect(savedPerformerCounts(["old"], {})).toEqual({});
  });
});

describe("pickShuffleSlug", () => {
  const byPerformer = {
    "radhanath-swami": ["a", "b"],
    "agnidev-prabhu": ["c"],
  };
  const all = ["a", "b", "c", "d", "e"];

  it("returns null when nothing has audio", () => {
    expect(pickShuffleSlug([], byPerformer, emptyPrefs())).toBeNull();
  });

  it("draws from the whole corpus when nobody is followed", () => {
    const prefs = emptyPrefs();
    expect(all).toContain(pickShuffleSlug(all, byPerformer, prefs, () => 0.1));
  });

  it("draws from a followed singer's songs when the roll falls inside the favoured share", () => {
    const prefs = { ...emptyPrefs(), followedPerformerIds: ["radhanath-swami"] };
    // 0.1 < 0.7, so the favoured pool is used.
    expect(["a", "b"]).toContain(pickShuffleSlug(all, byPerformer, prefs, () => 0.1));
  });

  it("still reaches the wider corpus, so shuffle does not become a filter", () => {
    const prefs = { ...emptyPrefs(), followedPerformerIds: ["radhanath-swami"] };
    // 0.9 > 0.7, so the full pool is used — discovery survives.
    expect(pickShuffleSlug(all, byPerformer, prefs, () => 0.9)).toBe("e");
  });

  it("ignores followed songs that have no audio", () => {
    const prefs = { ...emptyPrefs(), followedPerformerIds: ["radhanath-swami"] };
    expect(pickShuffleSlug(["b"], byPerformer, prefs, () => 0.1)).toBe("b");
  });
});

describe("per-song voice memory", () => {
  const onSong = (voices: Record<string, number>) => ({ ...emptyPrefs(), songVoiceScores: { "doyal-nitai": voices } });

  it("puts the voice the listener has listened to on this song above a followed singer", () => {
    const prefs = { ...onSong({ "sivarama-prabhu": 2 }), followedPerformerIds: ["agnidev-prabhu"] };
    const [top] = rankRecordings(all, prefs, { songSlug: "doyal-nitai" });
    expect(top!.recording.performerId).toBe("sivarama-prabhu");
    expect(explainRank(top!)).toBe("First because you've listened to sivarama prabhu sing this");
  });

  it("only applies on that song", () => {
    const prefs = { ...onSong({ "sivarama-prabhu": 2 }), followedPerformerIds: ["agnidev-prabhu"] };
    expect(pickRecording(all, prefs, { songSlug: "another-song" })!.performerId).toBe("agnidev-prabhu");
  });

  it("drops a voice that was skipped on this song, without a reason line", () => {
    const prefs = onSong({ "radhanath-swami": -2 });
    const ranked = rankRecordings(all, { ...prefs, listenScores: { "radhanath-swami": 5 } }, { songSlug: "doyal-nitai" });
    expect(ranked.at(-1)!.recording.performerId).toBe("radhanath-swami");
    expect(ranked.at(-1)!.reasons).not.toContain("you skipped");
  });

  it("does not let one skip bury a followed singer", () => {
    const prefs = { ...onSong({ "agnidev-prabhu": -1 }), followedPerformerIds: ["agnidev-prabhu"] };
    expect(pickRecording(all, prefs, { songSlug: "doyal-nitai" })!.performerId).toBe("agnidev-prabhu");
  });
});

describe("similarity fills gaps only", () => {
  const performers = new Map<string, Performer>([["radhanath-swami", perf({ id: "radhanath-swami", name: "Radhanath Swami" })]]);

  it("leads with a singer similar to one the listener likes when nothing else is known", () => {
    const prefs = { ...emptyPrefs(), similarity: { "agnidev-prabhu": { boost: 0.6, likeId: "radhanath-swami" } } };
    const [top] = rankRecordings([sivarama, agnidev], prefs, { performers });
    expect(top!.recording.performerId).toBe("agnidev-prabhu");
    expect(explainRank(top!)).toBe("First because they sing many of the same songs as Radhanath Swami");
  });

  it("never outranks a direct signal", () => {
    const prefs = {
      ...emptyPrefs(),
      recentPerformerIds: ["sivarama-prabhu"],
      similarity: { "agnidev-prabhu": { boost: 1, likeId: "radhanath-swami" } },
    };
    expect(pickRecording([sivarama, agnidev], prefs)!.performerId).toBe("sivarama-prabhu");
  });
});

describe("anotherVoice", () => {
  it("offers the best voice not yet heard on a song the listener knows", () => {
    const prefs = { ...emptyPrefs(), songVoiceScores: { s: { "radhanath-swami": 3 } }, followedPerformerIds: ["agnidev-prabhu"] };
    const ranked = rankRecordings(all, prefs, { songSlug: "s" });
    expect(anotherVoice(ranked, prefs, "s")!.performerId).toBe("agnidev-prabhu");
  });

  it("offers nothing on a song with no history", () => {
    expect(anotherVoice(rankRecordings(all, emptyPrefs()), emptyPrefs(), "s")).toBeNull();
  });

  it("offers nothing when every voice has been heard", () => {
    const prefs = { ...emptyPrefs(), songVoiceScores: { s: { "radhanath-swami": 3, "sivarama-prabhu": 1, "agnidev-prabhu": -1 } } };
    expect(anotherVoice(rankRecordings(all, prefs, { songSlug: "s" }), prefs, "s")).toBeNull();
  });
});

describe("favouredPerformers", () => {
  it("adds the most-listened singers to the followed ones", () => {
    const prefs = { ...emptyPrefs(), followedPerformerIds: ["a"], listenScores: { b: 6, c: 1, a: 9 } };
    expect(favouredPerformers(prefs)).toEqual(["a", "b"]);
  });

  it("lets shuffle lean toward a singer the listener only ever listened to", () => {
    const prefs = { ...emptyPrefs(), listenScores: { "radhanath-swami": 4 } };
    expect(["a", "b"]).toContain(pickShuffleSlug(["a", "b", "c"], { "radhanath-swami": ["a", "b"] }, prefs, () => 0.1));
  });
});

describe("orderCollection", () => {
  const songs = [
    songSummary({ slug: "one", hasAudio: true }),
    songSummary({ slug: "two", hasAudio: true }),
    songSummary({ slug: "silent", hasAudio: false }),
    songSummary({ slug: "three", hasAudio: true }),
    songSummary({ slug: "four", hasAudio: true }),
  ];
  const performersBySlug = { one: ["p"], two: ["p", "q"], three: ["q"], four: ["p"] };

  it("keeps the collection's order when nothing is known, and drops songs without audio", () => {
    expect(orderCollection(songs, { prefs: emptyPrefs(), likedSlugs: [], performersBySlug }).map((s) => s.slug)).toEqual(["one", "two", "three", "four"]);
  });

  it("puts saved songs first, then the songs sung by the listener's singers", () => {
    const prefs = { ...emptyPrefs(), followedPerformerIds: ["q"] };
    const order = orderCollection(songs, { prefs, likedSlugs: ["four"], performersBySlug }).map((s) => s.slug);
    expect(order).toEqual(["four", "two", "three", "one"]);
  });

  it("on a singer's page ranks by that singer's standing on each song", () => {
    const prefs = { ...emptyPrefs(), songVoiceScores: { four: { p: 3 } }, followedPerformerIds: ["q"] };
    const order = orderCollection(songs, { prefs, likedSlugs: [], performersBySlug, preferPerformerId: "p" }).map((s) => s.slug);
    expect(order[0]).toBe("four");
  });
});
