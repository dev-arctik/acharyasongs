// packages/core/src/text.ts
// Tidies spacing for display. The source text pads lines with runs of spaces, which a browser collapses by itself and a phone does not.

/** Runs of spaces become one and spaces around a line break go, while the breaks themselves stay: the same result as CSS `white-space: pre-line`. */
export const collapseSpaces = (text: string): string => text.replace(/[ \t]+/g, " ").replace(/ ?(\r\n|\n) ?/g, "\n").trim();
