#!/usr/bin/env bash
# make_short.sh <short id> ...: every step from a voiced inbox to the local site, one short after another.
# import (all gates) -> slow clips over 175 wpm to about 165 -> finish_film.sh (build, lint, render, QA, motion) -> publish.mjs
# (web encodes, captions, content/films/<id>.json) -> contact sheet -> remove the ~500 MB master once QA, motion and encodes passed.
# Logs: films/_shorts/<id>/out/make.log. Prints one line per short. A short that fails keeps its files and is not published.
set -u
R="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$R"
LV=~/.claude/skills/learn-video/scripts
for S in "$@"; do
  F=films/_shorts/$S; I=films/_review/voice-scripts/inbox-gemini/$S; mkdir -p "$F/out"; L=$F/out/make.log; : > "$L"; t=$(date +%s)
  no() { echo "$S: NOT DONE, $1 (see $L)"; }
  python3 films/_kit3d/import_voice.py "$F" "$I" --keep --source gemini >> "$L" 2>&1
  grep -q "beats .*Missing: none" "$L" || { no "clips rejected: $(grep 'NOT IMPORTED' "$L" | tail -1)"; continue; }
  FAST=$(python3 -c "
import json,sys
for b,m in json.load(open(sys.argv[1]+'/audio/manifest.json')).items():
    w=len(m['text'].split())/m['duration_s']*60
    if w>175: print(b, round(165/w,2))" "$F")
  if [ -n "$FAST" ]; then
    mkdir -p "$F/video"
    while read -r b k; do python3 $LV/slow_clip.py "$F" "$b" "$k" >> "$L" 2>&1 || echo "slow_clip failed $b" >> "$L"; done <<< "$FAST"
    python3 films/_kit3d/words_for.py "$F" $FAST >> "$L" 2>&1 || { no "word timings of a slowed clip are off"; continue; }
    grep -q "slow_clip failed" "$L" && { no "slowing a clip failed"; continue; }
  fi
  SKIP_IMPORT=1 films/_kit3d/finish_film.sh "$F" >> "$L" 2>&1
  [ "$(grep -c 'RESULT PASS' "$L")" -ge 2 ] || { no "$(grep -E '^STOP|RESULT' "$L" | tail -1)"; continue; }
  TR=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['track'])" "$F/storyboard.json")
  node films/_kit3d/publish.mjs "$F" "${S%%__*}" --short "${S/__//}" --track "$TR" >> "$L" 2>&1 || { no "publish failed"; continue; }
  W=public/films-media/$S; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$W/light-1080.mp4"); M=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F/out/light.mp4")
  python3 -c "import sys; a,b=map(float,sys.argv[1:]); sys.exit(abs(a-b)>0.2)" "$D" "$M" || { no "web encode length $D vs master $M"; continue; }
  ffmpeg -v error -y -i "$W/light-1080.mp4" -vf "fps=16/$D,scale=500:-1,tile=4x4:padding=4" -frames:v 1 "$F/out/sheet.jpg"
  rm -f "$F/out/light.mp4"
  echo "$S: DONE ${D%.*} s in $(( ($(date +%s) - t) / 60 )) min${FAST:+, slowed: $(echo "$FAST" | cut -d' ' -f1 | tr '\n' ' ')}"
done
