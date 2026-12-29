// packages/core/src/count.test.ts
// B26: 262 songs have exactly one recording, and the song page said "1 recordings".

import { describe, expect, it } from "vitest";

import { countOf } from "./count.js";

describe("countOf", () => {
  it("uses the singular for one", () => {
    expect(countOf(1, "recording")).toBe("1 recording");
  });

  it("uses the plural for zero and many", () => {
    expect(countOf(0, "song")).toBe("0 songs");
    expect(countOf(15, "recording")).toBe("15 recordings");
  });
});
