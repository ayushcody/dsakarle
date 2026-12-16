"""Greedy film ("One Meeting Room"): every number on screen comes from here, or from data/<track>/trace.json (re-checked here).

    python3 code/examples.py      -> code/examples.json and scenes/data.js
"""
import json
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
DATA = FILM.parent / "data"
TR = {k: json.loads((DATA / f"{k}/trace.json").read_text()) for k in ("intervals", "jump", "merge")}
TOPIC = json.loads((FILM.parents[3] / "content/topics/greedy.json").read_text())

fmt = lambda iv: f"{iv[0]}–{iv[1]}"


def fits(plan):
    """No two meetings overlap; touching ends (one ends at 3, the next starts at 3) are fine."""
    s = sorted(plan, key=lambda iv: iv[0])
    return all(a[1] <= b[0] for a, b in zip(s, s[1:]))


def best(reqs):
    """Brute force: the largest plan that fits, and how many plans were tried (every subset)."""
    tried, top = 0, []
    for k in range(len(reqs) + 1):
        for plan in combinations(reqs, k):
            tried += 1
            if fits(plan) and len(plan) > len(top):
                top = list(plan)
    return top, tried


def greedy(reqs, key, strict=False):
    """Sort by key, then keep every request that starts at or after the last kept end. Returns kept, steps."""
    last, kept, steps = float("-inf"), [], []
    for iv in sorted(reqs, key=key):
        ok = iv[0] > last if strict else iv[0] >= last
        steps.append({"iv": list(iv), "keep": ok, "last_before": None if last == float("-inf") else last})
        if ok:
            kept.append(list(iv)); last = iv[1]
    return kept, steps


by_end = lambda iv: iv[1]  # stable, like the site tracer
by_start = lambda iv: (iv[0], iv[1])
by_len = lambda iv: (iv[1] - iv[0], iv[0])

# ---------------------------------------------------------------- s01 hook (lesson hook.paragraphs)
H = [(8, 12), (9, 10), (10, 11), (11, 12)]
hs, _ = greedy(H, by_start)
he, hsteps = greedy(H, by_end)
hb, _ = best(H)
assert [fmt(x) for x in hs] == ["8–12"] and len(hs) == 1
assert [fmt(x) for x in he] == ["9–10", "10–11", "11–12"] and len(he) == 3 == len(hb)
hours = max(e for _, e in H) - min(s for s, _ in H)
assert hours == 4
# a tie in end time (8–12 and 11–12 both end at 12) does not change the count, whichever goes first
assert len(greedy(H, lambda iv: (iv[1], -iv[0]))[0]) == len(greedy(H, lambda iv: (iv[1], iv[0]))[0]) == 3
hook = {"reqs": [list(x) for x in H], "start_first": hs, "end_first": he, "best": len(hb), "hours": hours}

# ---------------------------------------------------------------- s02 tool: sort by a key (same four requests)
tools = {"by_start": [list(x) for x in sorted(H, key=by_start)], "by_end": [list(x) for x in sorted(H, key=by_end)]}
assert [fmt(x) for x in tools["by_end"]] == ["9–10", "10–11", "8–12", "11–12"]
assert [fmt(x) for x in tools["by_start"]] == ["8–12", "9–10", "10–11", "11–12"]

# ---------------------------------------------------------------- s03 idea: which one frees me soonest? (hook data)
idea = {"order": [fmt(x) for x in he], "frees": [x[1] for x in he], "count": len(he)}
assert idea["frees"] == [10, 11, 12]

# ---------------------------------------------------------------- s04 why it's safe: the exchange argument
X = [(1, 3), (2, 4), (4, 6), (6, 8)]
xbest, _ = best(X)
arjun = [(2, 4), (4, 6), (6, 8)]
assert fits(arjun) and len(arjun) == len(xbest) == 3
g0 = min(X, key=by_end)
assert g0 == (1, 3) and g0[1] <= arjun[0][1]
swapped = [g0] + arjun[1:]
assert fits(swapped) and len(swapped) == 3
exchange = {"reqs": [list(x) for x in X], "arjun": [list(x) for x in arjun], "greedy_first": list(g0), "swapped": [list(x) for x in swapped], "best": 3}

# ---------------------------------------------------------------- s05/s06 the Stage's intervals track (re-check the trace)
T = TR["intervals"]
pre = [tuple(x) for x in T["preset"]["value"]["intervals"]]
assert pre == [(1, 2), (2, 3), (3, 4), (1, 3)]
kept, steps = greedy(pre, by_end)
srt = [fmt(x) for x in sorted(pre, key=by_end)]
assert srt == T["frames"][1]["scene"]["cells"] == ["1–2", "2–3", "1–3", "3–4"]
assert [s["keep"] for s in steps] == [True, True, False, True]
removed = len(pre) - len(kept)
assert removed == T["result"] == 1 == T["frames"][-1]["vars"]["removed"]
assert T["frames"][-1]["vars"]["last_end"] == 4
F = []
for i, f in enumerate(T["frames"]):
    marks = {m["index"]: m["role"] for m in f["scene"].get("marks", [])}
    ptr = (f["scene"].get("pointers") or [{}])[0].get("index")
    F.append({"cells": f["scene"]["cells"], "marks": marks, "i": ptr, "last_end": f["vars"]["last_end"], "removed": f["vars"]["removed"],
              "at": f["at"], "gauge": f["gauge"]["value"], "ann": [a["text"] for a in f["scene"].get("annotations", [])]})
pr = next(p for p in T["predicts"] if p["frame"] == 7)
assert pr["answer"] == "Drop it" and F[7]["i"] == 2 and F[8]["marks"][2] == "discarded"
run = {"cells": srt, "given": [fmt(x) for x in pre], "frames": F, "removed": removed, "kept": len(kept),
       "predict": {"frame": 7, "prompt": pr["prompt"], "options": pr["options"], "answer": pr["answer"]},
       "gauge_max": T["frames"][0]["gauge"]["max"]}
shape = TOPIC["shape"]
assert shape["scene"]["cells"] == ["1–2", "2–3", "1–3", "3–4"]
name_it = {"cells": shape["scene"]["cells"], "callouts": [c["text"] for c in shape["callouts"]]}

# ---------------------------------------------------------------- s07 signature: a whole day at the fort (12 requests, 8 to 20)
DAY = [(8, 11), (8, 9), (9, 12), (9, 10), (10, 13), (11, 12), (12, 15), (12, 14), (13, 16), (14, 17), (16, 18), (17, 20)]
dk, dsteps = greedy(DAY, by_end)
db, dtried = best(DAY)
ds, _ = greedy(DAY, by_start)
assert len(dk) == len(db), (dk, db)
assert len(DAY) == 12 and dtried == 2 ** 12 == 4096
day = {"reqs": [list(x) for x in DAY], "order": [s["iv"] for s in dsteps], "keep": [s["keep"] for s in dsteps],
       "kept": dk, "count": len(dk), "best": len(db), "start_first": len(ds), "h0": 8, "h1": 20}
assert [fmt(x) for x in dk] == ["8–9", "9–10", "11–12", "12–14", "14–17", "17–20"] and day["count"] == 6 and day["start_first"] < 6

# ---------------------------------------------------------------- s08 slow vs smart: every plan vs one sorted pass
race = {"n": 12, "plans": dtried, "checks": len(DAY), "n30": 30, "plans30": 2 ** 30, "checks30": 30}
assert race["plans30"] == 1073741824

# ---------------------------------------------------------------- s09 other tracks (re-check the traces)
J = TR["jump"]; nums = J["preset"]["value"]["nums"]
reach = 0; stuck = None
for i, v in enumerate(nums):
    if i > reach: stuck = i; break
    reach = max(reach, i + v)
assert nums == [3, 2, 1, 0, 4] and reach == 3 and stuck == 4 and J["result"] is False
M = TR["merge"]; mi = sorted(M["preset"]["value"]["intervals"])
merged = []
for a, b in mi:
    if merged and a <= merged[-1][1]: merged[-1][1] = max(merged[-1][1], b)
    else: merged.append([a, b])
assert merged == M["result"] == [[1, 6], [8, 10], [15, 20]]
other = {"jump": {"nums": nums, "reach": reach, "stuck": stuck, "last": len(nums) - 1},
         "merge": {"given": [fmt(x) for x in M["preset"]["value"]["intervals"]], "sorted": [fmt(x) for x in mi], "merged": [fmt(x) for x in merged]}}

# ---------------------------------------------------------------- s10 traps
# 1) the wrong sort key: shortest first (template.notes[0]: 3–5 between 1–4 and 4–8)
L3 = [(1, 4), (3, 5), (4, 8)]
ls, _ = greedy(L3, by_len); le, _ = greedy(L3, by_end); lb, _ = best(L3)
assert [fmt(x) for x in ls] == ["3–5"] and [fmt(x) for x in le] == ["1–4", "4–8"] and len(lb) == 2
# also start-first (template.notes[0]: 0–10 in front of three short ones), shown in the cold open with the hook
S4 = [(0, 10), (1, 3), (4, 6), (7, 9)]
assert len(greedy(S4, by_start)[0]) == 1 and len(greedy(S4, by_end)[0]) == 3
# 2) greedy without proof: coins 1, 3, 4 for 6
def coin_greedy(coins, amt):
    out = []
    for c in sorted(coins, reverse=True):
        while amt >= c: out.append(c); amt -= c
    return out
def coin_best(coins, amt):
    dp = [[]] + [None] * amt
    for a in range(1, amt + 1):
        for c in coins:
            if c <= a and dp[a - c] is not None and (dp[a] is None or len(dp[a - c]) + 1 < len(dp[a])): dp[a] = dp[a - c] + [c]
    return sorted(dp[amt], reverse=True)
cg, cb = coin_greedy([1, 3, 4], 6), coin_best([1, 3, 4], 6)
assert cg == [4, 1, 1] and cb == [3, 3]
# coins like 1, 5, 10, 25: greedy matches the best for every amount up to 100 (template.notes[4])
assert all(len(coin_greedy([1, 5, 10, 25], a)) == len(coin_best([1, 5, 10, 25], a)) for a in range(1, 101))
# 3) touching ends: start > last_end instead of >= on the Stage preset
tk, _ = greedy(pre, by_end, strict=True)
assert [fmt(x) for x in tk] == ["1–2", "3–4"] and len(pre) - len(tk) == 2
traps = {"shortest": {"reqs": [list(x) for x in L3], "greedy": [list(x) for x in ls], "right": [list(x) for x in le]},
         "coins": {"coins": [1, 3, 4], "amount": 6, "greedy": cg, "best": cb},
         "touch": {"strict_kept": [fmt(x) for x in tk], "strict_removed": len(pre) - len(tk), "right_removed": removed}}

# ---------------------------------------------------------------- s12 self-test
ST = [(1, 3), (2, 5), (3, 4), (4, 7), (6, 8)]
sk, ssteps = greedy(ST, by_end); sb, _ = best(ST)
assert [fmt(x) for x in sk] == ["1–3", "3–4", "4–7"] and len(sk) == len(sb) == 3
selftest = {"reqs": [list(x) for x in ST], "order": [s["iv"] for s in ssteps], "keep": [s["keep"] for s in ssteps], "kept": sk, "count": len(sk)}

out = {"hook": hook, "tools": tools, "idea": idea, "exchange": exchange, "name": name_it, "run": run, "day": day, "race": race,
       "other": other, "traps": traps, "selftest": selftest}
(HERE / "examples.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
(FILM / "scenes/data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out, ensure_ascii=False) + ";\n")
print("ok: hook", [fmt(x) for x in he], "| day kept", [fmt(x) for x in dk], "of", len(DAY), "start-first", day["start_first"], "| plans", dtried,
      "| coins", cg, cb, "| strict", [fmt(x) for x in tk], "| selftest", [fmt(x) for x in sk])
