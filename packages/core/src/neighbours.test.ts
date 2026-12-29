// packages/core/src/neighbours.test.ts
// Reading a landing wrongly would count a finished song as skipped, or ignore "repeat this song".

import { expect, it } from "vitest";

import { readLanding, SONG_POSITION } from "./neighbours.js";

it.each([
  ["the clip before the song", SONG_POSITION - 1, 40, 200, "previous"],
  ["the clip before it, near the end", SONG_POSITION - 1, 199, 200, "previous"],
  ["the clip after, midway", SONG_POSITION + 1, 40, 200, "next"],
  ["the clip after, at the end", SONG_POSITION + 1, 200, 200, "ended"],
  ["the clip after, on a slightly late report", SONG_POSITION + 1, 198.6, 200, "ended"],
  ["the clip after, just before that", SONG_POSITION + 1, 198.4, 200, "next"],
  ["the clip after, length unknown", SONG_POSITION + 1, 40, null, "next"],
] as const)("landing on %s", (_, index, position, duration, expected) => {
  expect(readLanding(index, position, duration)).toBe(expected);
});
