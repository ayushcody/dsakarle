#!/usr/bin/env bash
# finish_film.sh <slug> [import args…]: Gemini inbox -> import -> build (stop on CUE WARNINGS) -> final light render -> QA.
# Example: films/_kit3d/finish_film.sh binary-search --accept s03b     (set SKIP_IMPORT=1 to reuse the clips already in audio/)
# A short (or any film folder): pass its folder, e.g. films/_kit3d/finish_film.sh films/_shorts/linked-lists__reverse
#   (its Gemini inbox is inbox-gemini/<folder name>).
set -u
R="$(cd "$(dirname "$0")/../.." && pwd)"
S=$1; shift
if [ -d "$S" ] && [ -f "$S/storyboard.json" ]; then F="$(cd "$S" && pwd)"; S=$(basename "$F")
else FD=${FILM_DIR:-3d}; [ "$S" = sliding-window ] && FD=3d-v2; F=$R/films/_lessons/$S/$FD; fi   # sliding-window ships from 3d-v2
echo "== $S start $(date +%T)"
if [ "${SKIP_IMPORT:-0}" != 1 ]; then
  python3 $R/films/_kit3d/import_voice.py $F $R/films/_review/voice-scripts/inbox-gemini/$S --keep --source gemini "$@" 2>&1 | grep -E "WROTE|beats|NOT IMPORTED|sources"
fi
python3 $R/films/_kit3d/import_voice.py $F --audit 2>&1 | grep -E "beats|MIXED"
MISS=$(python3 -c "import json,os,sys;f=sys.argv[1];print(' '.join(b['id'] for s in json.load(open(f+'/storyboard.json'))['scenes'] for b in s['beats'] if not os.path.exists(f'{f}/audio/{b[\"id\"]}.wav')))" "$F")
if [ -n "$MISS" ]; then echo "STOP $S: no audio for $MISS"; exit 4; fi
python3 $R/films/_kit3d/level_clips.py $F 2>&1 | grep -E "^level|SKIPPED"   # per-clip spread <= 1.5 LU for qa_video
python3 $R/films/_kit3d/level_clips.py $F 2>&1 | grep -E "^level|SKIPPED"   # again: the limiter can leave a lifted clip a little low
B=$(node $R/films/_kit3d/build.mjs $F 2>&1 | grep -v MODULE_TYPE)
W=$(echo "$B" | sed -n '/CUE WARNINGS:/,/^camera:/p' | grep -vE "CUE WARNINGS:|^camera:")
echo "$B" | grep -E "^camera:|motion|WARN" | grep -vE "CUE WARNINGS:|CAMERA WARNINGS:"
if [ -n "$W" ]; then   # transcriber spellings: add the closest transcript span as an alternative, rebuild once
  echo "$B" | python3 $R/films/_kit3d/auto_cues.py $F
  B=$(node $R/films/_kit3d/build.mjs $F 2>&1 | grep -v MODULE_TYPE)
  W=$(echo "$B" | sed -n '/CUE WARNINGS:/,/^camera:/p' | grep -vE "CUE WARNINGS:|^camera:")
fi
if [ -n "$W" ]; then echo "STOP $S: cue warnings"; echo "$W"; exit 2; fi
# camera warnings (a move over 24 px/frame, a streak effect, two characters in one spot) would fail motion_check after an hour's render
CW=$(echo "$B" | sed -n '/^CAMERA WARNINGS:/,$p' | grep -v "CAMERA WARNINGS:")
if [ -n "$CW" ]; then echo "STOP $S: camera warnings"; echo "$CW"; exit 3; fi
mkdir -p $F/out
cd $F/video && npx hyperframes@0.10.22 lint 2>&1 | tail -1
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes@0.10.22 render --fps 30 --quality delivery -o ../out/light.mp4 > ../out/render-final.log 2>&1
echo "render exit $?"
python3 ~/.claude/skills/learn-video/scripts/qa_video.py .. ../out/light.mp4 2>&1 | tail -3
# every flagged moment, not just the verdict (also kept in out/motion-check.txt)
[ "${MOTION_LATER:-0}" != 1 ] && [ -f $R/films/_kit3d/motion_check.py ] && python3 $R/films/_kit3d/motion_check.py ../out/light.mp4 2>&1 | grep -v "^motion_check:" | tee ../out/motion-check.txt
echo "== $S DONE $(date +%T)"
