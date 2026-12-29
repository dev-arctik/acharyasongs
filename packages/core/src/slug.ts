// packages/core/src/slug.ts
// Stable, URL-safe ids derived from names. Used for song, performer, composer and book ids.
// Folding first means "Śrī Kṛṣṇa" and "Sri Krsna" produce the same slug.

import { fold } from "./diacritics.js";

/** Lowercase, diacritic-free, hyphen-separated. Empty input yields "untitled". */
export function slugify(input: string): string {
  const s = fold(input)
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "untitled";
}

/** Appends -2, -3 … when a slug is already taken, so ids stay unique and stable. */
export function uniqueSlug(base: string, taken: Set<string>): string {
  if (!taken.has(base)) {
    taken.add(base);
    return base;
  }
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  const out = `${base}-${n}`;
  taken.add(out);
  return out;
}
