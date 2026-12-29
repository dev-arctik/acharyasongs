// packages/tokens/src/index.ts
// The design tokens as plain data, for apps that cannot read CSS (the phone). Components use the semantic names here, never the palette underneath.
// apps/web/src/styles/tokens.css holds the same values with the reasoning behind each; tokens.test.ts fails if the two ever disagree, so change both together.

export * from "./color";
export * from "./palette";
export * from "./scale";
