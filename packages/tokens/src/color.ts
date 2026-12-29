// packages/tokens/src/color.ts
// OKLCH to sRGB hex, and the OKLab blend CSS calls color-mix. The palette is written in OKLCH, which React Native cannot parse.
// Matrices are Björn Ottosson's published OKLab ones, the same the CSS Color specification uses.

/** Lightness 0-1, chroma, hue in degrees: the three numbers inside CSS oklch(). */
export type Oklch = readonly [lightness: number, chroma: number, hue: number];

type Oklab = readonly [l: number, a: number, b: number];

function toOklab([l, c, h]: Oklch): Oklab {
  const rad = (h * Math.PI) / 180;
  return [l, c * Math.cos(rad), c * Math.sin(rad)];
}

function encodeChannel(linear: number): string {
  const clipped = Math.min(1, Math.max(0, linear));
  const srgb = clipped <= 0.0031308 ? 12.92 * clipped : 1.055 * clipped ** (1 / 2.4) - 0.055;
  return Math.round(srgb * 255).toString(16).padStart(2, "0");
}

function oklabToHex([l, a, b]: Oklab): string {
  const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const red = 4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short;
  const green = -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short;
  const blue = -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short;
  return `#${encodeChannel(red)}${encodeChannel(green)}${encodeChannel(blue)}`;
}

export const oklchToHex = (color: Oklch): string => oklabToHex(toOklab(color));

/** Same result as CSS `color-mix(in oklab, <over> <percent>%, <under>)`. */
export function mixToHex(over: Oklch, percent: number, under: Oklch): string {
  const share = percent / 100;
  const [l1, a1, b1] = toOklab(over);
  const [l2, a2, b2] = toOklab(under);
  const blend = (x: number, y: number) => x * share + y * (1 - share);
  return oklabToHex([blend(l1, l2), blend(a1, a2), blend(b1, b2)]);
}
