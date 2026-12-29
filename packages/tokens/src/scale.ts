// packages/tokens/src/scale.ts
// Type, spacing and corner sizes, in CSS pixels, which are the same unit as React Native's density-independent points.
// Line height is kept as the ratio the stylesheet uses; an app that scales text multiplies the size first, so tall IAST marks keep their room at every reader size.

/** CSS writes sizes in rem; this is the browser default they are measured against. */
export const REM = 16;

export interface TypeStep {
  /** Pixels at the default text size. */
  size: number;
  /** Multiple of the size, as in CSS. */
  lineHeight: number;
  weight?: number;
  /** In em, as in CSS. Never set on verse or translation: tracking separates a letter from its combining mark. */
  letterSpacing?: number;
}

export const type = {
  hero: { size: 40, lineHeight: 1.06, weight: 700, letterSpacing: -0.02 },
  display: { size: 28, lineHeight: 1.15, weight: 700, letterSpacing: -0.015 },
  h1: { size: 22, lineHeight: 1.25, weight: 700, letterSpacing: -0.01 },
  h2: { size: 17, lineHeight: 1.3, weight: 600 },
  h3: { size: 15, lineHeight: 1.35, weight: 600 },
  verse: { size: 19, lineHeight: 1.75 },
  translation: { size: 16, lineHeight: 1.7 },
  body: { size: 15, lineHeight: 1.55 },
  caption: { size: 13, lineHeight: 1.4 },
  overline: { size: 11, lineHeight: 1.3, letterSpacing: 0.06 },
} as const satisfies Record<string, TypeStep>;

export type TypeName = keyof typeof type;

/** Bengali, Devanagari and Oriya stack marks above and below the line, so they need more leading than Latin at the same size. */
export const INDIC_LINE_HEIGHT = 1.95;

export const radius = { sm: 4, md: 8, lg: 12, xl: 16, pill: 999 } as const;

/** One spacing step. Layouts use whole multiples, like Tailwind's p-4 on the web. */
export const SPACING = 4;

export const space = (steps: number): number => steps * SPACING;
