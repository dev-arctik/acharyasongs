// packages/tokens/src/tokens.test.ts
// Keeps the phone and the web looking the same: every value here is compared with the web's stylesheet, in both directions, so neither can gain or change a token alone.
// Also checks the colour maths against published reference values.

import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { INDIC_LINE_HEIGHT, PRIMITIVES, REM, ROLES, SPACING, TINTS, colors, mixToHex, oklchToHex, radius, type, type TypeStep } from "./index";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = read("../../../apps/web/src/styles/tokens.css");
const globalCss = read("../../../apps/web/src/styles/global.css");

/** The variables declared in the block that opens with `selector`. */
function variables(selector: string): Map<string, string> {
  const start = css.indexOf(`${selector} {`);
  expect(start, `${selector} is missing from tokens.css`).toBeGreaterThanOrEqual(0);
  const block = css.slice(start, css.indexOf("\n}", start));
  return new Map([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
}

const theme = variables("@theme static");
const withPrefix = (prefix: string) => new Map([...theme].filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k.slice(prefix.length), v]));

describe("tokens match the web stylesheet", () => {
  it.each([["dark", ":root"], ["day", ':root[data-theme="day"]']] as const)("%s palette", (name, selector) => {
    const parsed = Object.fromEntries([...variables(selector)].map(([k, v]) => [k, v.match(/[\d.]+/g)!.map(Number)]));
    expect(parsed).toEqual(PRIMITIVES[name]);
  });

  it("colour roles", () => {
    const expected = Object.fromEntries([
      ...Object.entries(ROLES).map(([role, name]) => [role, `var(--${name})`]),
      ...Object.entries(TINTS).map(([role, t]) => [role, `color-mix(in oklab, var(--${t.over}) ${t.percent}%, var(--${t.under}))`]),
    ]);
    expect(Object.fromEntries(withPrefix("color-"))).toEqual(expected);
  });

  it("type scale", () => {
    const parsed: Record<string, TypeStep> = {};
    for (const [key, value] of withPrefix("text-")) {
      const [name, property] = key.split("--") as [string, string | undefined];
      const step = (parsed[name] ??= { size: 0, lineHeight: 0 });
      const n = Number.parseFloat(value);
      if (!property) step.size = n * REM;
      else if (property === "line-height") step.lineHeight = n;
      else if (property === "font-weight") step.weight = n;
      else if (property === "letter-spacing") step.letterSpacing = n;
      else throw new Error(`unknown type property ${key}`);
    }
    expect(parsed).toEqual(type);
  });

  it("corners, spacing and Indic leading", () => {
    const px = (v: string) => (v.endsWith("rem") ? Number.parseFloat(v) * REM : Number.parseFloat(v));
    expect(Object.fromEntries([...withPrefix("radius-")].map(([k, v]) => [k, px(v)]))).toEqual(radius);
    expect(px(theme.get("spacing")!)).toBe(SPACING);
    const indic = [...globalCss.matchAll(/:lang\([^{]+\{[^}]*line-height:\s*([\d.]+)/g)].map((m) => Number(m[1]));
    expect(new Set(indic)).toEqual(new Set([INDIC_LINE_HEIGHT]));
  });
});

describe("colour conversion", () => {
  it("matches the CSS Color reference values", () => {
    expect(oklchToHex([1, 0, 0])).toBe("#ffffff");
    expect(oklchToHex([0, 0, 0])).toBe("#000000");
    expect(oklchToHex([0.627955, 0.257683, 29.2339])).toBe("#ff0000");
    expect(oklchToHex([0.452014, 0.313214, 264.052])).toBe("#0000ff");
  });

  it("blends in OKLab like color-mix", () => {
    const white = [1, 0, 0] as const;
    const black = [0, 0, 0] as const;
    expect(mixToHex(white, 100, black)).toBe("#ffffff");
    expect(mixToHex(white, 0, black)).toBe("#000000");
    // OKLab's midpoint between black and white is darker than sRGB's #808080.
    expect(mixToHex(white, 50, black)).toBe("#636363");
  });

  it("gives every role a hex colour in both themes", () => {
    for (const set of Object.values(colors)) for (const hex of Object.values(set)) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
  });
});
