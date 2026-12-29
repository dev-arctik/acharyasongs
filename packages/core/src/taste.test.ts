// packages/core/src/taste.test.ts
// Locks down how plays become taste: what counts as a listen or a skip, how scores fade, and that a skip only judges one voice on one song.

import { describe, expect, it } from "vitest";

import { HALF_LIFE_DAYS, SKIP_HALF_LIFE_DAYS, classifyListen, decayedScore, emptyTaste, likingByPerformer, listenedInTick, pruneTaste, recordListen, tasteScores, topPerformers } from "./taste.js";

const DAY = 24 * 60 * 60 * 1000;

describe("classifyListen", () => {
  it("counts a short track played through to the end as listened", () => {
    expect(classifyListen(8, 8, "ended")).toBe("listened");
  });

  it("does not count a track that only ended because the listener seeked to its last seconds", () => {
    expect(classifyListen(3, 491, "ended")).toBe("neutral");
  });

  it("counts 30 seconds of real playing as a listen", () => {
    expect(classifyListen(30, 600, "moved-on")).toBe("listened");
  });

  it("counts half of a short track as a listen", () => {
    expect(classifyListen(25, 40, "moved-on")).toBe("listened");
  });

  it("calls a quick move to another track a skip", () => {
    expect(classifyListen(6, 400, "moved-on")).toBe("skipped");
  });

  it("does not call closing the app or pressing stop a skip", () => {
    expect(classifyListen(6, 400, "left")).toBe("neutral");
  });

  it("says nothing about the in-between: more than a skip, less than a listen", () => {
    expect(classifyListen(20, 400, "moved-on")).toBe("neutral");
  });

  it("does not use a share of an unknown duration", () => {
    expect(classifyListen(20, null, "moved-on")).toBe("neutral");
  });
});

describe("decayedScore", () => {
  it("halves after one half-life", () => {
    expect(decayedScore({ score: 4, at: 0 }, HALF_LIFE_DAYS * DAY)).toBeCloseTo(2);
  });

  it("fades a skip on the shorter half-life", () => {
    expect(decayedScore({ score: -4, at: 0 }, SKIP_HALF_LIFE_DAYS * DAY)).toBeCloseTo(-2);
  });

  it("does not grow when the clock is behind the stored time", () => {
    expect(decayedScore({ score: 4, at: 10 * DAY }, 0)).toBe(4);
  });
});

describe("recordListen", () => {
  const now = 100 * DAY;

  it("raises both the singer and that voice on that song for a listen", () => {
    const t = recordListen(emptyTaste(), { performerId: "p", songSlug: "s", outcome: "listened", now });
    expect(t.performers.p).toEqual({ score: 1, at: now });
    expect(t.songVoices.s?.p).toEqual({ score: 1, at: now });
  });

  it("lowers that voice on that song for a skip, and counts the skip against the singer overall", () => {
    let t = recordListen(emptyTaste(), { performerId: "p", songSlug: "other", outcome: "listened", now });
    t = recordListen(t, { performerId: "p", songSlug: "s", outcome: "skipped", now });
    expect(t.songVoices.s?.p?.score).toBe(-1);
    expect(t.performerSkips.p?.score).toBe(1);
    expect(tasteScores(t, now).performers.p ?? 0).toBe(0);
  });

  it("keeps a singer the listener skips more often than not out of the favourites, however many plays they let run", () => {
    let t = emptyTaste();
    for (let i = 0; i < 40; i++) {
      t = recordListen(t, { performerId: "solo", songSlug: `s${i}`, outcome: i % 5 < 2 ? "listened" : "skipped", now });
    }
    expect(tasteScores(t, now).performers.solo).toBeLessThan(0);
    expect(topPerformers(tasteScores(t, now).performers, 5)).toEqual([]);
  });

  it("leaves taste untouched for a neutral play", () => {
    const before = emptyTaste();
    expect(recordListen(before, { performerId: "p", songSlug: "s", outcome: "neutral", now })).toBe(before);
  });

  it("fades the old score before adding a new listen", () => {
    let t = recordListen(emptyTaste(), { performerId: "p", songSlug: "s", outcome: "listened", now: 0 });
    t = recordListen(t, { performerId: "p", songSlug: "s", outcome: "listened", now: HALF_LIFE_DAYS * DAY });
    expect(t.performers.p?.score).toBeCloseTo(1.5);
  });
});

describe("tasteScores and pruneTaste", () => {
  it("forgets signals that have faded to almost nothing", () => {
    const t = recordListen(emptyTaste(), { performerId: "p", songSlug: "s", outcome: "listened", now: 0 });
    const muchLater = HALF_LIFE_DAYS * DAY * 10;
    expect(tasteScores(t, muchLater)).toEqual({ performers: {}, songVoices: {} });
    expect(pruneTaste(t, muchLater)).toEqual(emptyTaste());
  });

  it("keeps a negative verdict until it fades too", () => {
    const t = recordListen(emptyTaste(), { performerId: "p", songSlug: "s", outcome: "skipped", now: 0 });
    expect(tasteScores(t, 0).songVoices.s?.p).toBe(-1);
  });
});

describe("listenedInTick", () => {
  it("counts ordinary playback", () => {
    expect(listenedInTick(0.25, 0.25)).toBe(0.25);
  });

  it("counts a long gap the browser reported late, as on a locked phone", () => {
    expect(listenedInTick(12, 12)).toBe(12);
  });

  it("counts nothing for a seek forward or back", () => {
    expect(listenedInTick(400, 0.25)).toBe(0);
    expect(listenedInTick(-30, 0.25)).toBe(0);
  });

  it("allows for faster playback", () => {
    expect(listenedInTick(2, 1, 2)).toBe(2);
  });
});

describe("likingByPerformer", () => {
  it("ranks a follow above saves above listening, and ignores negative listening", () => {
    const liked = likingByPerformer({ listenScores: { a: 3, b: -1 }, savedCounts: { c: 2 }, followedIds: ["d"] });
    expect(liked).toEqual({ a: 3, c: 4, d: 10 });
  });
});

describe("topPerformers", () => {
  it("returns the strongest singers above the threshold, strongest first, stable on ties", () => {
    expect(topPerformers({ a: 3, b: 5, c: 1, d: 3 }, 3)).toEqual(["b", "a", "d"]);
  });
});
