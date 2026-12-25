#!/usr/bin/env bash
# deliver.sh <slug>...: encode + publish a finished film (if its web copy is older than out/light.mp4), then copy the 1080p web version to Google Drive.
set -u
R="$(cd "$(dirname "$0")/../.." && pwd)"
G="${FILMS_DRIVE_DIR:-$HOME/Library/CloudStorage/GoogleDrive-ayushchougula@gmail.com/My Drive/DSA Karle Films}"
mkdir -p "$G"
for S in "$@"; do
  FD=${FILM_DIR:-3d}; [ "$S" = sliding-window ] && FD=3d-v2; M=$R/films/_lessons/$S/$FD/out/light.mp4; W=$R/public/films-media/$S/light-1080.mp4
  [ -f "$M" ] || { echo "$S: no final render"; continue; }
  D() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" 2>/dev/null | cut -d. -f1; }
  full() { local a=$(D "$1") b=$(D "$M"); [ -n "$a" ] && [ -n "$b" ] && [ $((a > b ? a - b : b - a)) -le 2 ]; }   # same length as the master
  if [ ! -f "$W" ] || [ "$W" -ot "$M" ] || ! full "$W" || [ ! -f "${W%-1080.mp4}-720.mp4" ]; then
    rm -f "$W"
    node $R/films/_kit3d/publish.mjs $R/films/_lessons/$S/$FD $S 2>&1 | grep -E "wrote content" 
  fi
  T=$(python3 -c "import json,sys;print(next((l['title'] for l in json.load(open('$R/content/curriculum.json'))['lessons'] if l['slug']=='$S'),'$S'))")
  full "$W" || { echo "$S: web encode broken or short, not copied"; continue; }
  cp "$W" "$G/$T.mp4"; full "$G/$T.mp4" || { rm -f "$G/$T.mp4"; echo "$S: Drive copy incomplete, removed"; continue; } && echo "$S -> Drive: $T.mp4 ($(du -h "$W" | cut -f1))"
done
