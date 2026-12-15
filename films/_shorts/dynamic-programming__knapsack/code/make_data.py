"""Build scenes/data.js from the real tracer export (data/trace.json). Every value on screen comes from here.
    python3 code/make_data.py   (from anywhere)
The same script serves the four DP table shorts (climb-stairs, unique-paths, coin-change, knapsack): the generic part
reads the grid frames; the per-tracer part adds what the signature shot needs, each computed for real and asserted
against the trace (routes, the greedy pick, the trail back through the table)."""
import json
from pathlib import Path
F = Path(__file__).resolve().parent.parent
tr = json.loads((F / "data/trace.json").read_text())
fr = tr["frames"]
ROOT = F.parents[2]

def marks(sc, role):
    return [[m["r"], m["c"]] for m in sc.get("marks", []) if m["role"] == role]

frames = []
for i, f in enumerate(fr):
    sc = f["scene"]
    foc, chg = marks(sc, "focus"), marks(sc, "changed")
    # cell: the cell this step is about (the focus, or the one cell it just wrote)
    cell = foc[0] if foc else chg[0] if len(chg) == 1 else None
    frames.append({"i": i, "at": f["at"], "rows": sc["rows"], "focus": foc[0] if foc else None, "cell": cell, "compare": marks(sc, "compare"),
                   "changed": marks(sc, "changed"), "found": marks(sc, "found"), "vars": f["vars"],
                   "filled": f.get("gauge", {}).get("value"), "say": f["say"]})
first = fr[0]["scene"]

# time and space in the lesson's own words: the template that runs this tracer, else the lesson's worked example for it
topic = json.loads((ROOT / "content/topics" / f"{tr['lesson']}.json").read_text())
cost_src = None
if topic.get("template", {}).get("tracer") == tr["tracer"]:
    tpl, cost_src = topic["template"], "template"
else:
    tpl = next((e for e in topic.get("examples", []) if e.get("tracer") == tr["tracer"]), None)
    cost_src = f"example '{tpl['title']}'" if tpl else None
if tpl:
    time, space = tpl["time"], tpl["space"].split(",")[0].strip()
else:
    # no template or example runs this tracer: the lesson's definition ("the running time is roughly the number of
    # states times the work to compute one state, and the table is the main memory cost") applied to the trace's table
    assert "number of states times the work to compute one state" in json.dumps(topic) and "the table is the main memory cost" in json.dumps(topic)
    time, space, cost_src = "O(n · W)", "O(n · W)", "lesson definition (states × work per state; the table is the memory)"

out = {"tracer": tr["tracer"], "label": tr["label"], "preset": tr["preset"], "result": tr["result"], "anchors": tr["anchors"],
       "predicts": tr["predicts"], "rowLabels": first.get("rowLabels"), "colLabels": first.get("colLabels"),
       "gaugeMax": fr[0]["gauge"]["max"], "gaugeLabel": fr[0]["gauge"]["label"], "time": time, "space": space, "costSrc": cost_src,
       "frames": frames}
last = frames[-1]["rows"]
algo = tr["tracer"].split("/")[1]

if algo == "climb-stairs":
    n = tr["preset"]["value"]["n"]
    # a route for Tara's climb in the signature shot: two stairs at a time where she can (one real route of the 89)
    route, s = [0], 0
    while s < n:
        s += 2 if s + 2 <= n else 1
        route.append(s)
    out.update({"n": n, "route": route})
    assert last[0][n] == tr["result"]

if algo == "unique-paths":
    m, n = tr["preset"]["value"]["m"], tr["preset"]["value"]["n"]
    routes = []
    def walk(r, c, path):
        if (r, c) == (m - 1, n - 1):
            routes.append(path); return
        if c + 1 < n: walk(r, c + 1, path + [[r, c + 1]])
        if r + 1 < m: walk(r + 1, c, path + [[r + 1, c]])
    walk(0, 0, [[0, 0]])
    assert len(routes) == tr["result"] == last[m - 1][n - 1], (len(routes), tr["result"])
    out.update({"m": m, "n": n, "routes": routes})

if algo == "coin-change":
    coins, amount = tr["preset"]["value"]["coins"], tr["preset"]["value"]["amount"]
    # biggest coin first (what Tara tries in s01): run for real
    greedy, left = [], amount
    for c in sorted(coins, reverse=True):
        while c <= left:
            greedy.append(c); left -= c
    assert left == 0
    # the trail back: for each amount, the coin of the last 'keep' frame that lowered dp[a]
    via = {}
    for k, f in enumerate(fr):
        if f["at"] == "keep" and any(m["role"] == "changed" for m in f["scene"].get("marks", [])):
            via[f["vars"]["a"]] = f["vars"]["coin"]
    trail, a = [], amount
    while a > 0:
        trail.append([a, via[a]]); a -= via[a]
    assert len(trail) == tr["result"] == last[0][amount]
    assert len(greedy) > tr["result"]
    out.update({"coins": coins, "amount": amount, "greedy": greedy, "trail": trail})

if algo == "knapsack":
    v = tr["preset"]["value"]
    W, wt, val = v["capacity"], v["weights"], v["values"]
    # heaviest first (Arjun's idea in s01): run for real
    greedy, room = [], W
    for k in sorted(range(len(wt)), key=lambda k: -wt[k]):
        if wt[k] <= room:
            greedy.append(k); room -= wt[k]
    # the trail back through the final table: a row that changes the value took its item
    take, w, path = [], W, []
    for i in range(len(wt), 0, -1):
        took = last[i][w] != last[i - 1][w]
        path.append([i, w, took])
        if took:
            take.append(i - 1); w -= wt[i - 1]
    take.reverse()
    assert sum(val[k] for k in take) == tr["result"] == last[len(wt)][W] and sum(wt[k] for k in take) <= W
    assert sum(val[k] for k in greedy) < tr["result"]
    out.update({"W": W, "wt": wt, "val": val, "greedy": greedy, "greedyValue": sum(val[k] for k in greedy), "take": take,
                "takeWeight": sum(wt[k] for k in take), "path": path, "cells": len(last) * len(last[0])})
    assert out["cells"] == out["gaugeMax"]

(F / "scenes/data.js").write_text(f"// generated by code/make_data.py from data/trace.json ({tr['tracer']}, preset {tr['preset']['index']}). Don't edit.\nexport default " + json.dumps(out, ensure_ascii=False) + ";\n")
print("frames", len(frames), "result", tr["result"], "time", time, "space", space, "from", cost_src)
