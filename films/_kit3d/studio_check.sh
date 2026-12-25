#!/usr/bin/env bash
# studio_check.sh <short id> ...: every import gate (dry run) on AI Studio clips in inbox-gemini, three shorts at a time.
# A short with all clips and no FIX is marked ready in status.tsv, so make_short.sh / daily_shorts.sh render it.
cd "$(dirname "$0")/../.."; A=films/_review/voice-scripts/gemini-api
one() { mkdir -p "$A/$1"; python3 films/_kit3d/import_voice.py "films/_shorts/$1" "films/_review/voice-scripts/inbox-gemini/$1" --dry-run --keep --source gemini > "$A/$1/check.txt" 2>&1; }
n=0; for s in "$@"; do one "$s" & n=$((n+1)); [ $((n % 3)) = 0 ] && wait; done; wait
for s in "$@"; do
  c=$A/$s/check.txt
  if grep -q "beats .*Missing: none" "$c"; then printf '%s\tready\tAI Studio clips\n' "$s" >> $A/status.tsv; echo "$s: READY"; else echo "$s: $(grep -E 'Missing' "$c" | tr -s ' ')"; fi
  grep -E 'text   FIX|voice  |edges  FIX|error|splits into' "$c" | tr -s ' ' ; awk '/^s[0-9]+[a-z] +(narrator|Tara|Arjun) /&&/FIX *$/{print "   " $1, "FIX"}' "$c"
done
