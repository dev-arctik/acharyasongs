// packages/core/src/artwork.test.ts
// Fallback artwork must be stable for an id, and initials must come from the name itself, not its honorifics.

import { describe, expect, it } from "vitest";

import { fallbackArt, initials } from "./artwork.js";
import { ALL_THEMES } from "./themes.js";

describe("fallbackArt", () => {
  it("gives the same id the same artwork, within the allowed ranges", () => {
    for (const id of ["adharam-madhuram", "hg-sivarama-prabhu", "gitavali", ""]) {
      const art = fallbackArt(id);
      expect(fallbackArt(id)).toEqual(art);
      expect(ALL_THEMES).toContain(art.theme);
      expect(art.light).toBeGreaterThanOrEqual(30);
      expect(art.light).toBeLessThan(38);
      expect(art.hue2).toBeLessThan(360);
    }
  });
});

describe("initials", () => {
  it.each([
    ["HH Bhakti Caru Swami", "BC"],
    ["HG Jaysacinanda (2)", "J"],
    ["12. Śaraṇāgati", "Ś"],
    ["Srila Prabhupada", "P"],
    ["Swami", "S"],
    ["", "?"],
  ])("%s gives %s", (label, expected) => {
    expect(initials(label)).toBe(expected);
  });
});
