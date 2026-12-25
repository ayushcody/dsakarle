#!/usr/bin/env bash
# daily_shorts.sh [--list | --make]: one day's work on the shorts within the free Gemini limit (about 80 clips, resets 1:30 pm IST).
# Voices the shorts that are not on the local site yet, in films/_handoff/shorts-list.md order, until the limit stops it;
# then runs make_short.sh on each one whose voice is ready. Never commits, pushes or uploads. --list only prints the queue; --make only renders what is voiced.
# Only one copy runs at a time. No render starts with less than 5 GB free. Log: films/_review/voice-scripts/gemini-api/daily.log
set -u
R="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$R"
A=films/_review/voice-scripts/gemini-api; mkdir -p "$A"
queue() { python3 - "$1" <<'P'
import re, sys
from pathlib import Path
st = {}; REMAKE = "sliding-window__max-sum-k"
p = Path("films/_review/voice-scripts/gemini-api/status.tsv")
for l in p.read_text().splitlines() if p.exists() else []:
    c = l.split("\t"); st[c[0]] = c[1]                      # the latest line wins
seen = []
for t, a in re.findall(r"^\| \d+ \|[^|]*\|[^|]*\| `([\w-]+)/([\w-]+)`", Path("films/_handoff/shorts-list.md").read_text(), re.M):
    s = f"{t}__{a}"
    if s in seen or not Path(f"films/_shorts/{s}/storyboard.json").exists() or Path(f"content/films/{s}.json").exists() and s != REMAKE: continue
    seen.append(s)
if REMAKE in seen:                                          # old 2D film on the site: done only once make_short.sh wrote its sheet
    seen.remove(REMAKE)
    if not Path(f"films/_shorts/{REMAKE}/out/sheet.jpg").exists(): seen.append(REMAKE)
started = lambda s: any(Path(f"films/_review/voice-scripts/gemini-api/{s}/audio").glob("*.wav"))
seen.sort(key=lambda s: not started(s))                     # partly voiced shorts first
for s in seen:
    if (st.get(s) == "ready") == (sys.argv[1] == "make"): print(s)
P
}
if [ "${1:-}" = --list ]; then echo "to voice: $(queue voice | wc -l | tr -d ' ')"; queue voice; echo "voiced, to make: $(queue make | wc -l | tr -d ' ')"; queue make; exit; fi
K=$A/daily.lock
if ! mkdir "$K" 2>/dev/null; then
  if kill -0 "$(cat "$K/pid" 2>/dev/null)" 2>/dev/null; then echo "already running"; exit 3; fi
  echo "clearing a lock left by a stopped run"
fi
echo $$ > "$K/pid"; trap 'rm -rf "$K"' EXIT
exec > >(tee -a "$A/daily.log") 2>&1
echo "== $(date '+%F %T') start"
if [ "${1:-}" != --make ]; then
  IDS=(); while read -r s; do [ -n "$s" ] && IDS+=("$s"); done < <(queue voice)
  [ ${#IDS[@]} -gt 0 ] && python3 films/_kit3d/voice_batch.py "${IDS[@]}"
fi
TRIED=" "
while :; do                                                 # the queue is read again each time: shorts can become ready meanwhile
  s=""; for q in $(queue make); do [[ "$TRIED" == *" $q "* ]] || { s=$q; break; }; done
  [ -n "$s" ] || break
  TRIED="$TRIED$s "
  G=$(df -g . | awk 'NR==2{print $4}')
  [ "$G" -ge 5 ] || { echo "STOP: only $G GB free, no more renders"; break; }
  films/_kit3d/make_short.sh "$s" < /dev/null
done
echo "== $(date '+%F %T') end: $(queue voice | wc -l | tr -d ' ') to voice, $(queue make | wc -l | tr -d ' ') voiced but not made"
