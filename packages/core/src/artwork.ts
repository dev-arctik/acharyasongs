// packages/core/src/artwork.ts
// What to show for a song, singer or book before or without its own picture: a stable colour, a stable theme artwork, and a person's initials.
// Shared so the same item looks the same on the web and the phone.

import { ALL_THEMES, type SongTheme } from "./themes.js";

/**
 * A curated set of base hues rather than a continuous sweep. A sweep sounds fairer but lands most ids in whatever band happens to be widest — the first version put nearly every singer in olive.
 * All sit clear of the accent's hue (279), which would otherwise swallow the accent wherever the two appear together.
 */
const HUES = [12, 340, 300, 235, 200, 168, 132, 38] as const;

/** Small deterministic hash — same id, same artwork, on every device and every reload. */
function hash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export interface FallbackArt {
  /** Start and end hue of the gradient, in degrees. */
  hue: number;
  hue2: number;
  /** Lightness of the lighter end, in percent. */
  light: number;
  /** Theme artwork for something with no theme of its own. */
  theme: SongTheme;
}

export function fallbackArt(id: string): FallbackArt {
  const h = hash(id);
  const hue = HUES[h % HUES.length]!;
  return { hue, hue2: (hue + 24) % 360, light: 30 + ((h >> 3) % 8), theme: ALL_THEMES[h % ALL_THEMES.length]! };
}

/** Initials from the meaningful part of a name, ignoring honorifics and list numbering. */
export function initials(label: string): string {
  // Strip anything that is not a letter first: a name like "HG Jaysacinanda (2)" was yielding "J(" because the bracket counted as the start of a word.
  const letters = (text: string) => text.replace(/[^\p{L}\s]/gu, " ").split(/\s+/).filter(Boolean);
  const words = letters(label.replace(/^\s*\d+[.)]\s*/, "")).filter((w) => !/^(HH|HG|Sri|Srila|Sriman|Swami|Prabhu|Maharaj)$/i.test(w));
  const pick = words.length > 0 ? words : letters(label);
  return pick.slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("") || "?";
}
