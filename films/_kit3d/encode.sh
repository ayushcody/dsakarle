#!/usr/bin/env bash
# Encode the web ladder for one lesson film (kit v2).
#   films/_kit3d/encode.sh <film_dir> <slug>
# Reads <film_dir>/out/{light,dark}.mp4, writes public/films-media/<slug>/{light,dark}-{1080,720}.mp4 and poster-{light,dark}.webp.
# 1080p: H.264 CRF 21 capped at 6 Mbit/s (720p: 3 Mbit/s) so grain-heavy films stay streamable; -tune film (grain-heavy dark renders get CRF 23); 720p: CRF 23. AAC 160k, faststart.
set -euo pipefail
FILM="$1"; SLUG="$2"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="$ROOT/public/films-media/$SLUG"
mkdir -p "$OUT"
[ -f "$FILM/out/light.mp4" ] || { echo "missing $FILM/out/light.mp4"; exit 1; }
for TH in light dark; do
  SRC="$FILM/out/$TH.mp4"
  [ -f "$SRC" ] || { echo "no $TH render: skipping (light only)"; continue; }
  C1080=21; [ "$TH" = dark ] && C1080=23
  ffmpeg -loglevel error -y -i "$SRC" -c:v libx264 -preset slow -tune film -crf $C1080 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -profile:v high \
    -c:a aac -b:a 160k -movflags +faststart "$OUT/$TH-1080.mp4"
  ffmpeg -loglevel error -y -i "$SRC" -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -tune film -crf 23 -maxrate 3M -bufsize 6M -pix_fmt yuv420p \
    -c:a aac -b:a 128k -movflags +faststart "$OUT/$TH-720.mp4"
  POS="${POSTER_T:-12}"
  # this ffmpeg has no libwebp: grab a PNG, then cwebp (Homebrew) or Pillow
  ffmpeg -loglevel error -y -ss "$POS" -i "$SRC" -frames:v 1 -vf scale=1280:-1 "$OUT/poster-$TH.png"
  if command -v cwebp >/dev/null; then cwebp -quiet -q 82 "$OUT/poster-$TH.png" -o "$OUT/poster-$TH.webp"
  else python3 -c "import sys; from PIL import Image; Image.open(sys.argv[1]).save(sys.argv[2], quality=82)" "$OUT/poster-$TH.png" "$OUT/poster-$TH.webp"; fi
  rm -f "$OUT/poster-$TH.png"
done
ls -lh "$OUT"
