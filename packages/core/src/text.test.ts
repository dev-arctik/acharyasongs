// packages/core/src/text.test.ts
// Verse line breaks carry the metre, so collapsing spaces must never touch them.

import { expect, it } from "vitest";

import { collapseSpaces } from "./text.js";

it.each([
  ["jaya  jaya\t rādhā", "jaya jaya rādhā"],
  ["  line one   \n   line two ", "line one\nline two"],
  ["verse one\n\nverse two", "verse one\n\nverse two"],
  ["already tidy", "already tidy"],
  ["", ""],
])("%j becomes %j", (raw, tidy) => {
  expect(collapseSpaces(raw)).toBe(tidy);
});
