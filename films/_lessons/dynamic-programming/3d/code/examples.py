# Every number on screen in the Dynamic Programming film ("The Fort Stairs") comes from this file's output
# (examples.json -> scenes/data.js), or straight from the site's traces in ../data/<track>/trace.json,
# which this file re-runs and checks.   python3 code/examples.py   (asserts its own results)
import json, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"
trace = lambda t: json.loads((DATA / t / "trace.json").read_text())
topic = json.loads((DATA / "lesson.json").read_text())   # the site's lesson content (content/topics/dynamic-programming.json)
sys.setrecursionlimit(10000)

# ---------------------------------------------------------------- the stairs table (Stage track "stairs", preset n = 10)
st = trace("stairs")
N = st["preset"]["value"]["n"]
def table(n, base0=1, base1=1):
    dp = [None] * (n + 1)
    dp[0] = base0
    if n >= 1: dp[1] = base1
    for i in range(2, n + 1): dp[i] = dp[i - 1] + dp[i - 2]
    return dp
DP = table(N)
assert N == 10 and DP == st["frames"][-1]["scene"]["rows"][0] and DP[N] == st["result"] == 89
assert DP == [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]
# the trace's own frames, in order: (at, rows, say)
stairs_frames = [{"at": f["at"], "row": f["scene"]["rows"][0], "say": f["say"],
                  "focus": next((m["c"] for m in f["scene"].get("marks", []) if m["role"] == "focus"), None)} for f in st["frames"]]
PRED = next(p for p in st["predicts"] if p["frame"] == 2)          # the film's predict pause: what goes in dp[2]?
assert PRED["answer"] == "2" and PRED["options"] == ["3", "2", "1"]

# brute force: list every route of 1- and 2-steps, to prove the count really is 89
def routes(n):
    if n == 0: return [[]]
    out = [r + [1] for r in routes(n - 1)]
    if n >= 2: out += [r + [2] for r in routes(n - 2)]
    return out
R10 = routes(N)
assert len(R10) == 89
assert [1] * 10 in R10 and [2] * 5 in R10
by_last = {1: sum(1 for r in R10 if r[-1] == 1), 2: sum(1 for r in R10 if r[-1] == 2)}
assert by_last == {1: 55, 2: 34}                                   # last move from stair 9 (55) or stair 8 (34)
# a few routes shown in the cold open (as step lists)
SHOW = [[1] * 10, [2] * 5, [2, 1, 1, 2, 2, 1, 1]]
assert all(r in R10 for r in SHOW) and all(sum(r) == 10 for r in SHOW)
# the hook's growth: about 1.6 times per extra stair, and 45 stairs passes 1.8 billion
big = table(45)
assert big[45] == 1836311903 and big[45] > 1.8e9
ratio = DP[10] / DP[9]
assert round(ratio, 1) == 1.6

# ---------------------------------------------------------------- plain recursion: the tree explodes with repeats
def plain_tree(n):
    nodes = []
    def go(k, p, d):
        i = len(nodes); nodes.append({"k": k, "p": p, "d": d})
        if k <= 1: return
        go(k - 1, i, d + 1); go(k - 2, i, d + 1)
    go(n, -1, 0); return nodes
T10 = plain_tree(N)
asked = {k: sum(1 for x in T10 if x["k"] == k) for k in range(N + 1)}
assert len(T10) == 177
assert asked[10] == 1 and asked[9] == 1 and asked[8] == 2 and asked[7] == 3 and asked[6] == 5 and asked[2] == 34
DEPTH = max(x["d"] for x in T10)
assert DEPTH == 9
def plain_calls(n):          # calls made by ways(n) = ways(n-1) + ways(n-2), base ways(0) = ways(1) = 1
    c = [1, 1]
    for i in range(2, n + 1): c.append(1 + c[i - 1] + c[i - 2])
    return c[n]
def memo_calls(n):
    calls, memo = 0, {}
    def go(k):
        nonlocal calls; calls += 1
        if k <= 1: return 1
        if k in memo: return memo[k]
        memo[k] = go(k - 1) + go(k - 2); return memo[k]
    v = go(n); return calls, v
assert plain_calls(10) == 177
m10, v10 = memo_calls(10); assert (m10, v10) == (19, 89)
P40, (M40, V40) = plain_calls(40), memo_calls(40)
assert P40 == 331160281 and (M40, V40) == (79, 165580141)
SERIES = {"n": list(range(41)), "plain": [plain_calls(n) for n in range(41)], "memo": [memo_calls(n)[0] for n in range(41)], "cells": [n + 1 for n in range(41)]}
assert SERIES["plain"][10] == 177 and SERIES["memo"][40] == 79 and SERIES["cells"][40] == 41 and SERIES["plain"][40] == 331160281
FILLS10, FILLS40 = N - 1, 40 - 1                                     # table: one addition per stair from 2 to n
CELLS10 = N + 1
# the lesson's quiz: "plain recursion ... becomes very slow around n = 40"
assert "40" in topic["conceptQuiz"][0]["question"]

# ---------------------------------------------------------------- grid paths (Stage track "paths", 3 x 4)
pa = trace("paths")
M, Nn = pa["preset"]["value"]["m"], pa["preset"]["value"]["n"]
G = [[1] * Nn for _ in range(M)]
order = []
for r in range(1, M):
    for c in range(1, Nn):
        G[r][c] = G[r - 1][c] + G[r][c - 1]; order.append([r, c, G[r - 1][c], G[r][c - 1], G[r][c]])
assert (M, Nn) == (3, 4) and G == pa["frames"][-1]["scene"]["rows"] and G[-1][-1] == pa["result"] == 10
assert order[-1] == [2, 3, 4, 6, 10]
PPRED = next(p for p in pa["predicts"] if p["frame"] == 12)
assert PPRED["answer"] == "10", PPRED
# brute force: every right/down walk
def walks(r, c):
    if r == 0 or c == 0: return 1
    return walks(r - 1, c) + walks(r, c - 1)
assert walks(M - 1, Nn - 1) == 10
# the lesson page's picture (shape): the focus cell reads 4 above and 6 to the left
sh = topic["shape"]["scene"]["rows"]
assert sh[1][3] == 4 and sh[2][2] == 6

# ---------------------------------------------------------------- the other tracks (one shot each; final values from the traces)
co, kn, lc, ed, li = trace("coins"), trace("knapsack"), trace("lcs"), trace("edit-distance"), trace("lis")
def coin_change(coins, amount):
    INF = amount + 1; dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a: dp[a] = min(dp[a], dp[a - c] + 1)
    return dp
cdp = coin_change([1, 3, 4], 6)
assert cdp == co["frames"][-1]["scene"]["rows"][0] == [0, 1, 2, 1, 1, 2, 2] and co["result"] == 2
greedy = []; left = 6
for c in sorted([1, 3, 4], reverse=True):
    while c <= left: greedy.append(c); left -= c
assert greedy == [4, 1, 1]
def knap(w, v, cap):
    dp = [[0] * (cap + 1) for _ in range(len(w) + 1)]
    for i in range(1, len(w) + 1):
        for c in range(cap + 1):
            dp[i][c] = dp[i - 1][c]
            if w[i - 1] <= c: dp[i][c] = max(dp[i][c], dp[i - 1][c - w[i - 1]] + v[i - 1])
    return dp[-1][-1]
assert knap([2, 3, 4], [3, 4, 5], 5) == kn["result"] == 7
def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            dp[i][j] = dp[i - 1][j - 1] + 1 if a[i - 1] == b[j - 1] else max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]
assert lcs("ABCB", "BCAB") == lc["result"] == 3
def edit(a, b):
    dp = [[i + j if i == 0 or j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            dp[i][j] = dp[i - 1][j - 1] if a[i - 1] == b[j - 1] else 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[-1][-1]
assert edit("horse", "ros") == ed["result"] == 3
def lis(a):
    dp = [1] * len(a)
    for i in range(len(a)):
        for j in range(i):
            if a[j] < a[i]: dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)
assert lis([10, 9, 2, 5, 3, 7]) == li["result"] == 3
labels = {t["id"]: t["label"] for t in topic["stage"]["tracks"]}
OTHER = [
    {"id": "coins", "label": labels["coins"], "line": "coins 1, 3, 4 · make 6", "value": "2 coins", "note": "3 + 3"},
    {"id": "knapsack", "label": labels["knapsack"], "line": "capacity 5", "value": "best value 7", "note": ""},
    {"id": "lcs", "label": labels["lcs"], "line": "ABCB · BCAB", "value": "3 (BCB)", "note": ""},
    {"id": "edit-distance", "label": labels["edit-distance"], "line": "horse → ros", "value": "3 edits", "note": ""},
    {"id": "lis", "label": labels["lis"], "line": "10 9 2 5 3 7", "value": "3 (2, 3, 7)", "note": ""},
]
assert "BCB" in lc["frames"][-1]["say"] and "2, 3, 7" in li["frames"][-1]["say"]

# ---------------------------------------------------------------- traps
WRONG_BASE = table(N, base0=0, base1=1)                            # "zero ways to stand still"
assert WRONG_BASE[N] == 55 and WRONG_BASE[:4] == [0, 1, 1, 2]
# wrong order: fill from the top stair down, reading cells that are still empty (treated as 0)
wo = [1, 1] + [None] * (N - 1)
for i in range(N, 1, -1): wo[i] = (wo[i - 1] or 0) + (wo[i - 2] or 0)
WRONG_ORDER = wo
assert WRONG_ORDER == [1, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0]   # dp[10] read two empty cells: 0, not 89

# ---------------------------------------------------------------- spot it (the lesson's examples and quiz)
REACH = [e["title"] for e in topic["examples"]]
assert REACH == ["Climbing Stairs", "Unique Paths", "Coin Change"]
qz = {q["answer"]: q for q in topic["recognise"]["quiz"]}
NOT = [{"title": "Most meetings, no overlaps", "use": "greedy"}, {"title": "List every subset", "use": "recursion"},
       {"title": "Fewest steps through a maze", "use": "BFS"}]
assert qz["greedy"]["problem"].startswith("Given meetings") and qz["recursion"]["problem"].startswith("Return every subset") and qz["bfs-dfs"]["problem"].startswith("In a maze")

# ---------------------------------------------------------------- self-test: eleven stairs
E11 = table(11)
SELF = {"n": 11, "answer": E11[11], "a": E11[10], "b": E11[9]}
assert SELF == {"n": 11, "answer": 144, "a": 89, "b": 55}

out = {
    "n": N, "dp": DP, "frames": stairs_frames, "predict": {"frame": 2, "prompt": PRED["prompt"], "options": PRED["options"], "answer": PRED["answer"]},
    "routes": len(R10), "show": SHOW, "byLast": by_last, "ratio": round(ratio, 1), "big45": big[45],
    "tree": T10, "asked": asked, "depth": DEPTH,
    "calls": {"n10": {"plain": 177, "memo": m10, "fills": FILLS10, "cells": CELLS10},
              "n40": {"plain": P40, "memo": M40, "fills": FILLS40, "cells": 41, "value": V40}},
    "series": SERIES,
    "paths": {"m": M, "n": Nn, "grid": G, "order": order, "predictFrame": 12, "result": 10},
    "other": OTHER, "greedy": greedy, "coinDp": cdp,
    "wrongBase": WRONG_BASE, "wrongOrder": WRONG_ORDER,
    "reach": REACH, "not": NOT,
    "selfTest": SELF,
}
(HERE / "examples.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
(HERE.parent / "scenes" / "data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out, ensure_ascii=False) + ";\n")
print("ok: 89 routes (55 + 34);", len(T10), "plain calls vs", m10, "memo; n=40:", P40, "vs", M40, "; 45 stairs:", big[45], "; paths", G[-1][-1], "; wrong base", WRONG_BASE[N])
