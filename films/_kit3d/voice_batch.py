#!/usr/bin/env python3
"""Voice many shorts with the Gemini API, a few at a time, re-recording any take the import gates reject.

    python3 films/_kit3d/voice_batch.py [--workers 3] [--limit N] [<short id> ...]      (default: every short not yet voiced)

Per short: voice_short.sh, then import_voice.py --dry-run; beats marked FIX or read faster than 185 wpm are recorded again,
up to 3 rounds. Nothing is imported into a film here (finish_film.sh does that). One line per short goes to
_review/voice-scripts/gemini-api/status.tsv: ready | fix <beats> | stopped. Two shorts in a row stopped by quota end the run;
run it again later and it continues.
"""
import argparse, json, re, subprocess, threading, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

R = Path(__file__).resolve().parents[2]
API = R / "films/_review/voice-scripts/gemini-api"; INBOX = R / "films/_review/voice-scripts/inbox-gemini"
STATUS = API / "status.tsv"
ap = argparse.ArgumentParser(); ap.add_argument("ids", nargs="*"); ap.add_argument("--workers", type=int, default=3)
ap.add_argument("--limit", type=int)
a = ap.parse_args()
API.mkdir(parents=True, exist_ok=True)
done = {l.split("\t")[0] for l in STATUS.read_text().splitlines() if "\tready" in l} if STATUS.exists() else set()
ids = a.ids or [p.name for p in sorted((R / "films/_shorts").iterdir())
                if (p / "storyboard.json").exists() and not p.name.endswith(".stand-in") and p.name not in done]
ids = ids[:a.limit] if a.limit else ids
stop = threading.Event(); lock = threading.Lock(); quota = [0]


def run(*cmd):
    return subprocess.run([str(c) for c in cmd], cwd=R, capture_output=True, text=True)


def bad_beats(s):
    out = run("python3", "films/_kit3d/import_voice.py", f"films/_shorts/{s}", INBOX / s, "--source", "gemini", "--dry-run").stdout
    rows = re.findall(r"^(s\d+[a-z]*)\s+\w+\s+gemini\s+.*?\)\s+(\d+)\s.*\s(PASS|LISTEN|FIX)\s*$", out, re.M)
    (API / s / "check.txt").write_text(out)
    man = json.loads((API / s / "audio/manifest.json").read_text())      # AI Studio clips are slowed by make_short.sh, not re-recorded
    return (len(rows), [b for b, _, r in rows if r == "FIX"],
            [b for b, w, r in rows if r != "FIX" and int(w) > 185 and man.get(b, {}).get("source") != "ai-studio"])


def one(s):
    if stop.is_set():
        return
    t = time.time(); r = run("films/_kit3d/voice_short.sh", s); state = None
    for rnd in range(3):
        if r.returncode:
            state = "stopped\t" + " ".join(r.stdout.strip().splitlines()[-2:])[-200:]; break
        n, fix, fast = bad_beats(s)
        if not n:
            state = "stopped\timport check printed no rows"; break
        if not fix and (not fast or rnd == 2):
            state = f"ready\t{n} clips" + (f", slow down: {' '.join(fast)}" if fast else ""); break
        if rnd == 2:
            state = f"fix\t{' '.join(fix)}"; break
        r = run("films/_kit3d/voice_short.sh", s, "--force", *fix, *fast)
    with lock:
        quota[0] = quota[0] + 1 if state.startswith("stopped") else 0
        if quota[0] >= 2:
            stop.set()
        with STATUS.open("a") as f:
            f.write(f"{s}\t{state}\n")
        print(f"{time.strftime('%T')} {s}: {state.replace(chr(9), ' ')} ({time.time() - t:.0f} s)", flush=True)


with ThreadPoolExecutor(a.workers) as p:
    list(p.map(one, ids))
print("stopped early (quota or errors); run again later" if stop.is_set() else "batch finished")
