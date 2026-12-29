// packages/core/src/similarity.test.ts
// Locks down singer similarity from shared repertoire: the overlap measure, how liking spreads to similar singers, and the reverse index.

import { describe, expect, it } from "vitest";

import { jaccard, performersBySong, similarityBoosts } from "./similarity.js";

describe("jaccard", () => {
  it("is shared songs over all songs either sings", () => {
    expect(jaccard(new Set(["a", "b", "c"]), new Set(["b", "c", "d"]))).toBeCloseTo(2 / 4);
  });

  it("is zero when either repertoire is empty", () => {
    expect(jaccard(new Set(), new Set(["a"]))).toBe(0);
  });
});

describe("similarityBoosts", () => {
  const repertoire = {
    liked: ["a", "b", "c", "d"],
    close: ["a", "b", "c", "x"],
    far: ["a", "y", "z", "w", "v", "u", "t", "s", "r", "q", "p", "o", "n", "m", "l", "k", "j", "i", "h", "g", "f"],
    stranger: ["zz"],
  };

  it("boosts the singer who shares most of the liked singer's songs above one who shares little", () => {
    const b = similarityBoosts({ liked: 4 }, repertoire);
    expect(b.close?.likeId).toBe("liked");
    expect(b.close!.boost).toBeGreaterThan(b.far?.boost ?? 0);
  });

  it("ignores singers with nothing in common", () => {
    expect(similarityBoosts({ liked: 4 }, repertoire).stranger).toBeUndefined();
  });

  it("never boosts a singer the listener already likes", () => {
    expect(similarityBoosts({ liked: 4, close: 1 }, repertoire).close).toBeUndefined();
  });

  it("scales by how strongly the resembled singer is liked", () => {
    const strong = similarityBoosts({ liked: 4, other: 4 }, { ...repertoire, other: ["q"] });
    const weak = similarityBoosts({ liked: 1, other: 4 }, { ...repertoire, other: ["q"] });
    expect(weak.close!.boost).toBeLessThan(strong.close!.boost);
  });

  it("returns nothing when nothing is liked", () => {
    expect(similarityBoosts({}, repertoire)).toEqual({});
  });
});

describe("performersBySong", () => {
  it("inverts the reverse index", () => {
    expect(performersBySong({ p: ["a", "b"], q: ["b"] })).toEqual({ a: ["p"], b: ["p", "q"] });
  });
});
