#!/usr/bin/env bash
# scripts/add-singer-photo.sh <performer-id> <image-file> [fx,fy,zoom] [author] [license] [source]
#
# Installs a portrait for a singer: crops it square, resizes to 512px, writes it to
# packages/corpus/singers/<id>.jpg and prints the line to paste into
# packages/corpus/src/singers.ts.
#
#   fx,fy,zoom   how to frame the crop, as fractions of the original. fx,fy is the centre of
#                the square; zoom is its side as a fraction of the shorter edge.
#                Default 0.5,0.5,1 — dead centre, as large as fits.
#
#                Both halves matter. A portrait photographer rarely centres the head, so fx,fy
#                stops the face being clipped; and a full-height square around a head that fills
#                a third of the frame keeps whatever happened to be standing beside them, so
#                zoom is what actually makes it a portrait. Named presets are also accepted:
#                left, right, top, face (0.5,0.38,0.7).
#
# Use it with an image you have the right to publish. This script does not fetch from a URL on
# purpose: whether a particular picture may be republished is a judgement about permission, not
# something a script should decide for you.
set -euo pipefail

if [[ $# -lt 2 ]]; then
  echo "usage: scripts/add-singer-photo.sh <performer-id> <image-file> [frame] [author] [license] [source]"
  echo
  echo "  performer-id  the slug in the singer's URL, e.g. hh-radhanath-swami"
  echo "  image-file    a local image you have the right to publish"
  echo "  frame         fx,fy,zoom as fractions of the original, or one of:"
  echo "                  center left right top face"
  echo "                fx,fy is the centre of the crop; zoom is its side as a"
  echo "                fraction of the shorter edge. Faces are rarely centred and"
  echo "                rarely fill the frame, so both usually need setting."
  echo "                e.g.  0.45,0.34,0.56"
  echo "  author        photographer, for the credit and the EXIF"
  echo "  license       e.g. \"CC BY-SA 3.0\""
  echo "  source        URL the original came from"
  exit 2
fi

ID="$1"
SRC="$2"
FRAME="${3:-center}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/packages/corpus/singers/$ID.jpg"

[[ -f "$SRC" ]] || { echo "No such file: $SRC"; exit 1; }
mkdir -p "$(dirname "$OUT")"

python3 - "$SRC" "$OUT" "$FRAME" "${4:-}" "${5:-}" "${6:-}" <<'PY'
import sys
from PIL import Image

src, out, frame = sys.argv[1], sys.argv[2], sys.argv[3]
author, license_, source = sys.argv[4], sys.argv[5], sys.argv[6]

PRESETS = {
    "center": (0.50, 0.50, 1.0),
    "left":   (0.25, 0.50, 1.0),
    "right":  (0.75, 0.50, 1.0),
    "top":    (0.50, 0.25, 1.0),
    "face":   (0.50, 0.38, 0.70),
}
if frame in PRESETS:
    fx, fy, zoom = PRESETS[frame]
else:
    parts = [float(x) for x in frame.split(",")]
    fx, fy, zoom = (parts + [1.0])[:3]
im = Image.open(src).convert("RGB")
w, h = im.size
side = min(w, h)

side = int(side * zoom)
left = max(0, min(w - side, int(w * fx - side / 2)))
top = max(0, min(h - side, int(h * fy - side / 2)))
im = im.crop((left, top, left + side, top + side))
# 512 is the largest an avatar ever renders; anything beyond is bytes nobody sees.
im = im.resize((512, 512), Image.LANCZOS)

# Keep provenance attached to the bytes. Not sufficient attribution on its own — viewers do
# not read EXIF and pipelines strip it — but it survives the file being copied elsewhere.
exif = im.getexif()
if author:
    exif[0x013B] = author
if license_:
    exif[0x8298] = license_
if author or source:
    exif[0x010E] = f"Photograph by {author or 'unknown'}. {source} {license_}".strip()

im.save(out, "JPEG", quality=84, optimize=True, progressive=True, exif=exif)
print(f"{side}x{side} crop from ({left},{top}) -> 512x512")
PY

echo "Wrote $OUT ($(( $(stat -f%z "$OUT") / 1024 ))kB)"
echo
echo "Add to packages/corpus/src/singers.ts, then run pnpm extract:"
echo
echo "  { id: \"$ID\", photoUrl: \"/singers/$ID.jpg\", photoCredit: \"...\", ... }"
