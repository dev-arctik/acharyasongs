# packages/corpus/scripts/cover-colors.py
# Picks one dark page colour from every painted cover and theme artwork, and writes covers/colors.json, which the extract publishes. Run it after adding covers: python3 packages/corpus/scripts/cover-colors.py (needs Pillow).
# The result is committed because reading pictures is slow and the extract should not need an image library.
# The hue comes from the picture; lightness is fixed and strength capped, so white text always reads on it.

import json
import math
from pathlib import Path

from PIL import Image

PKG = Path(__file__).resolve().parent.parent
LIGHTNESS = 0.37
MAX_CHROMA = 0.095
BINS = 24


def linear(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def to_oklab(r, g, b):
    r, g, b = linear(r), linear(g), linear(b)
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s


def to_hex(l, a, b):
    x, y, z = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, (l - 0.0894841775 * a - 1.291485548 * b) ** 3
    rgb = 4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z
    enc = lambda c: 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
    return "#" + "".join(f"{round(enc(min(1, max(0, c))) * 255):02x}" for c in rgb)


def page_color(path):
    pixels = list(Image.open(path).convert("RGB").resize((48, 48)).getdata())
    bins = [[0.0, 0.0, 0.0] for _ in range(BINS)]
    for l, a, b in (to_oklab(*p) for p in pixels):
        chroma = math.hypot(a, b)
        # Near-black and near-white carry no colour anyone would name.
        if chroma < 0.03 or not 0.15 < l < 0.95:
            continue
        slot = bins[int((math.atan2(b, a) + math.pi) / (2 * math.pi) * BINS) % BINS]
        slot[0] += chroma
        slot[1] += a * chroma
        slot[2] += b * chroma
    weight, a, b = max(bins)
    if weight == 0:
        return to_hex(LIGHTNESS, 0, 0)
    a, b = a / weight, b / weight
    chroma = math.hypot(a, b)
    scale = min(chroma, MAX_CHROMA) / chroma
    return to_hex(LIGHTNESS, a * scale, b * scale)


colors = {
    "covers": {p.stem: page_color(p) for p in sorted((PKG / "covers").glob("*.jpg"))},
    "themes": {p.stem: page_color(p) for p in sorted((PKG / "art").glob("*.jpg"))},
}
(PKG / "covers" / "colors.json").write_text(json.dumps(colors, indent=0) + "\n")
print(len(colors["covers"]), "covers,", len(colors["themes"]), "theme artworks")
