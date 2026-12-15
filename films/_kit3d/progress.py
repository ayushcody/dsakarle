#!/usr/bin/env python3
"""Live terminal dashboard for the films autopilot.   python3 films/_kit3d/progress.py   (Ctrl+C to quit)"""
import json, os, re, shutil, subprocess, time
from pathlib import Path

R = Path(__file__).resolve().parents[2]
A = R / "films/_review/autopilot"
G = Path.home() / "Library/CloudStorage/GoogleDrive-ayushchougula@gmail.com/My Drive/DSA Karle Films"
ORDER = ["binary-search", "dynamic-programming", "bfs-dfs", "hash-maps", "bst", "greedy", "linked-lists", "sliding-window",
         "graphs", "heaps", "fast-and-slow-pointers", "arrays", "recursion", "prefix-sum", "queues", "searching", "stacks",
         "sorting", "strings", "trees", "tries", "two-pointers", "vectors"]
TITLE = {l["slug"]: l["title"] for l in json.load(open(R / "content/curriculum.json"))["lessons"]}
C = dict(g="\033[32m", b="\033[34m", y="\033[33m", r="\033[31m", m="\033[35m", d="\033[2m", B="\033[1m", x="\033[0m")


def fdir(s): return R / "films/_lessons" / s / ("3d-v2" if s == "sliding-window" else "3d")


def render_pct(s):
    log = fdir(s) / "out/render-final.log"
    if not log.exists() or time.time() - log.stat().st_mtime > 120: return None
    m = re.findall(r'"pct":(\d+)', log.read_text(errors="ignore")[-2000:])
    return int(m[-1]) if m else 0


def bar(p, w=30, col="b"):
    n = int(w * p / 100)
    return f"{C[col]}{'█' * n}{C['d']}{'░' * (w - n)}{C['x']} {p:3d}%"


def state(s):
    if (A / "done" / s).exists(): return "done", "delivered · site + Drive"
    t = (A / "state" / s).read_text().strip() if (A / "state" / s).exists() else "queued"
    if (A / "done" / f"{s}.qa").exists(): return "qa", "QA passed · delivering"
    if t.startswith("❌"): return "fail", t[2:]
    if t.startswith("🎙"): return "voice", t[2:].strip()
    if t.startswith("🔄") or render_pct(s) is not None: return "run", t[2:].strip() or "rendering"
    if s in ("strings", "trees", "tries", "two-pointers", "vectors"): return "voice", "waiting for Gemini voice"
    return "queue", t


def draw():
    cols = shutil.get_terminal_size().columns
    rows = [(s, *state(s)) for s in ORDER]
    n = {k: sum(1 for r in rows if r[1] == k) for k in ["done", "qa", "run", "queue", "voice", "fail"]}
    disk = shutil.disk_usage("/").free // 2**30
    alive = subprocess.run(["pgrep", "-f", "autopilot.sh"], capture_output=True).returncode == 0
    out = ["\033[H\033[2J", f"{C['B']} DSA KARLE FILMS · AUTOPILOT{C['x']}   {time.strftime('%a %H:%M:%S')}   "
           f"{C['g'] if alive else C['r']}● {'running' if alive else 'STOPPED'}{C['x']}   disk free {disk} GB", ""]
    out.append(" overall  " + bar(round(100 * (n["done"] + n["qa"]) / len(ORDER)), 40, "g") +
               f"   {n['done'] + n['qa']}/{len(ORDER)} finished")
    left = n["run"] + n["queue"]
    out.append(f" {C['d']}rendering {n['run']} · queued {n['queue']} · waiting voice {n['voice']} · failed {n['fail']}"
               f" · est. {left * 25 // 60}h{left * 25 % 60:02d}m for the voiced queue{C['x']}")
    out.append("")
    icon = dict(done=("✔", "g"), qa=("✔", "g"), run=("▶", "b"), queue=("·", "d"), voice=("♪", "m"), fail=("✖", "r"))
    for s, k, t in rows:
        i, col = icon[k]
        line = f" {C[col]}{i}{C['x']} {TITLE.get(s, s):<26.26} "
        p = render_pct(s) if k == "run" else None
        line += bar(p, 24) + f"  {C['d']}rendering{C['x']}" if p is not None else f"{C[col] if k != 'queue' else C['d']}{t[:cols - 32]}{C['x']}"
        out.append(line)
    logf = A / "autopilot.log"
    if logf.exists():
        out += ["", f" {C['B']}latest{C['x']}"] + [f" {C['d']}{l[:cols - 2]}{C['x']}" for l in logf.read_text().splitlines()[-5:]]
    out.append(f"\n {C['d']}Ctrl+C to quit · refreshes every 5 s · Drive: {len(list(G.glob('*.mp4'))) if G.exists() else 0} films{C['x']}")
    print("\n".join(out), flush=True)


try:
    while True:
        draw(); time.sleep(5)
except KeyboardInterrupt:
    print()
