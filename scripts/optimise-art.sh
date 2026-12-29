#!/usr/bin/env bash
# scripts/optimise-art.sh
# Converts generated theme artwork into web assets. The generator emits 1024px PNGs at 1.5-2.5MB
# each; shipping thirteen of those would cost more than the entire rest of the app. 800px JPEG
# at q80 keeps them crisp at the largest size they are ever shown (384pt player art on a 2x
# screen) and lands around 100kB.
set -euo pipefail

ART="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/packages/corpus/art"
shopt -s nullglob
converted=0

for png in "$ART"/*.png; do
  base="${png%.png}"
  sips -Z 800 -s format jpeg -s formatOptions 80 "$png" --out "$base.jpg" >/dev/null 2>&1
  rm -f "$png"
  converted=$((converted + 1))
done

if [[ $converted -eq 0 ]]; then
  echo "No new PNGs to convert."
else
  echo "Converted $converted artwork(s)."
fi
ls -la "$ART"/*.jpg 2>/dev/null | awk '{printf "  %-40s %skB\n", $9, int($5/1024)}'
