// packages/tokens/src/palette.ts
// The dark (default) and day palettes, and the semantic colours built from them. Mirrors both layers of apps/web/src/styles/tokens.css.
// Both themes share one mapping from palette to role, so a role can never exist in one theme and not the other.

import { mixToHex, oklchToHex, type Oklch } from "./color";

/** Raw values, keyed by their CSS variable name. Exported for the drift test only; components use `colors`. */
export const PRIMITIVES = {
  dark: {
    "n-08": [0.15, 0.008, 268],
    "n-12": [0.192, 0.009, 268],
    "n-16": [0.232, 0.011, 268],
    "n-22": [0.29, 0.013, 268],
    "n-38": [0.545, 0.014, 268],
    "n-44": [0.61, 0.013, 268],
    "n-56": [0.706, 0.011, 268],
    "n-78": [0.862, 0.007, 268],
    "n-92": [0.965, 0.004, 268],
    periwinkle: [0.745, 0.125, 279],
    "periwinkle-light": [0.82, 0.11, 279],
    ember: [0.7, 0.15, 22],
  },
  day: {
    "n-08": [0.985, 0.003, 268],
    "n-12": [1, 0, 268],
    "n-16": [0.962, 0.005, 268],
    "n-22": [0.93, 0.008, 268],
    "n-38": [0.64, 0.012, 268],
    "n-44": [0.545, 0.016, 268],
    "n-56": [0.52, 0.016, 268],
    "n-78": [0.38, 0.014, 268],
    "n-92": [0.24, 0.012, 268],
    periwinkle: [0.48, 0.15, 279],
    "periwinkle-light": [0.41, 0.16, 279],
    ember: [0.48, 0.17, 22],
  },
} as const satisfies Record<string, Record<string, Oklch>>;

export type ThemeName = keyof typeof PRIMITIVES;
export type PrimitiveName = keyof (typeof PRIMITIVES)["dark"];

/** Which palette entry each role uses. Names match the CSS `--color-*` variables. */
export const ROLES = {
  canvas: "n-08",
  surface: "n-12",
  "surface-raised": "n-16",
  "surface-hover": "n-22",
  ink: "n-92",
  "verse-ink": "n-92",
  "translation-ink": "n-78",
  muted: "n-56",
  faint: "n-44",
  "on-accent": "n-08",
  accent: "periwinkle",
  "accent-hover": "periwinkle-light",
  playing: "periwinkle",
  danger: "ember",
  border: "n-16",
  "border-strong": "n-22",
  "border-interactive": "n-38",
  focus: "periwinkle-light",
} as const satisfies Record<string, PrimitiveName>;

/** Tinted surfaces: a little of one colour over the plain surface. */
export const TINTS = {
  "surface-accent": { over: "periwinkle", percent: 14, under: "n-12" },
  "surface-danger": { over: "ember", percent: 16, under: "n-12" },
} as const satisfies Record<string, { over: PrimitiveName; percent: number; under: PrimitiveName }>;

export type ColorName = keyof typeof ROLES | keyof typeof TINTS;
export type Colors = Record<ColorName, string>;

function build(theme: ThemeName): Colors {
  const palette: Record<PrimitiveName, Oklch> = PRIMITIVES[theme];
  const plain = Object.entries(ROLES).map(([role, name]) => [role, oklchToHex(palette[name])]);
  const tinted = Object.entries(TINTS).map(([role, t]) => [role, mixToHex(palette[t.over], t.percent, palette[t.under])]);
  return Object.fromEntries([...plain, ...tinted]) as Colors;
}

export const colors: Record<ThemeName, Colors> = { dark: build("dark"), day: build("day") };
