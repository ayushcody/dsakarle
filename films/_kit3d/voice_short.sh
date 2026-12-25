#!/usr/bin/env bash
# voice_short.sh <short id> [--force beat …]: Gemini API voice for one short, put in its inbox for finish_film.sh.
# Example: films/_kit3d/voice_short.sh linked-lists__reverse && films/_kit3d/finish_film.sh films/_shorts/linked-lists__reverse
# make_audio_plain.py = the learn-video make_audio.py with a text-only en-IN request (keys, clean, loudnorm, edges as is). Work files stay in
# _review/voice-scripts/gemini-api/<id>/, so a run stopped by the daily quota continues where it left off.
# Exit 0: every beat is in inbox-gemini/<id>/. Exit 4: quota or another error stopped it; run it again later.
set -u
R="$(cd "$(dirname "$0")/../.." && pwd)"
S=$1; shift
F=$R/films/_shorts/$S; W=$R/films/_review/voice-scripts/gemini-api/$S; I=$R/films/_review/voice-scripts/inbox-gemini/$S
[ -f "$F/storyboard.json" ] || { echo "no short $S"; exit 1; }
mkdir -p "$W/audio"
cp "$F/storyboard.json" "$W/storyboard.json"
python3 "$R/films/_kit3d/seed_voice.py" "$W" "$I"
python3 "$R/films/_kit3d/make_audio_plain.py" "$W" "$@" 2>&1 | grep -vE "^Traceback|^  File|^    "
want=$(python3 -c "import json,sys;print(' '.join(b['id'] for s in json.load(open(sys.argv[1]))['scenes'] for b in s['beats']))" "$W/storyboard.json")
for b in $want; do [ -f "$W/audio/$b.wav" ] || { echo "$S: incomplete, stopped at $b"; exit 4; }; done
mkdir -p "$I"
for b in $want; do cp "$W/audio/$b.wav" "$I/$b.wav"; done
echo "$S: all clips in $(basename "$(dirname "$I")")/$S"
