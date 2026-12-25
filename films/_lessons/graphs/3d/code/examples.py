# Every number on screen in the Graphs film ("The Course Map") comes from this file's output
# (examples.json -> scenes/data.js), or from the site's own traces (../data/<track>/trace.json), which this file
# reads, re-runs and checks.   python3 code/examples.py   (from films/_lessons/graphs/3d; it asserts its own results)
import itertools, json, math
from collections import deque
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"
ROOT = HERE.parents[4]
TOPIC = json.loads((ROOT / "content" / "topics" / "graphs.json").read_text())
TR = {t: json.loads((DATA / t / "trace.json").read_text()) for t in ("lists", "order", "cycle", "dijkstra", "union-find", "kruskal")}


def gpart(fr):
    return fr["scene"]["parts"][0]["scene"]


def graph_of(g):
    """Nodes (id, label, col, row) and edges (a, b, role, weight) of a trace graph scene."""
    nodes = [{"i": int(n["id"][1:]), "label": n["label"], "col": n["at"]["col"], "row": n["at"]["row"]} for n in g["nodes"]]
    edges = [{"a": int(e["from"][1:]), "b": int(e["to"][1:]), "role": e.get("role"), "w": e.get("weight")} for e in g["edges"]]
    return {"directed": g.get("directed", False), "nodes": nodes, "edges": edges,
            "marks": {str(int(m["id"][1:])): m["role"] for m in g.get("marks", [])},
            "badges": {str(int(b["id"][1:])): b["text"] for b in g.get("badges", [])}}


def kahn(n, edges):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in edges:
        adj[a].append(b); indeg[b] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order, steps = [], 0
    while q:
        u = q.popleft(); order.append(u); steps += 1
        for v in adj[u]:
            indeg[v] -= 1; steps += 1
            if indeg[v] == 0:
                q.append(v)
    return order, steps, indeg


def topo_frames(track):
    out = []
    for fr in TR[track]["frames"]:
        g = graph_of(gpart(fr))
        parts = fr["scene"]["parts"]
        out.append({"at": fr["at"], "u": fr["vars"]["u"], "v": fr["vars"]["v"],
                    "queue": parts[1]["scene"]["cells"], "order": parts[2]["scene"]["cells"],
                    "indeg": [int(g["badges"][str(i)].split()[1]) for i in range(len(g["nodes"]))],
                    "marks": g["marks"], "roles": {f'{e["a"]}-{e["b"]}': e["role"] for e in g["edges"] if e["role"]},
                    "say": fr["say"]})
    return out


# ---- the main track: course order (Kahn's algorithm on six courses)
O = TR["order"]
n6, E6 = O["preset"]["value"]["n"], [tuple(e) for e in O["preset"]["value"]["edges"]]
order, steps, _ = kahn(n6, E6)
assert order == O["result"]["order"] == [0, 1, 2, 3, 4, 5]
of = topo_frames("order")
assert len(of) == 21 and of[0]["indeg"] == [0, 1, 1, 1, 2, 2]
# the hook's rules: course 4 needs 1 and 2, course 5 needs 3 and 4
assert sorted(a for a, b in E6 if b == 4) == [1, 2] and sorted(a for a, b in E6 if b == 5) == [3, 4]
# the predict pause the film uses: trace frame 9 asks about edge 1->4 (node 4 at indegree 2): it still waits
pred = [p for p in O["predicts"] if p["frame"] == 9][0]
assert pred["answer"] == "No, it still waits" and of[10]["indeg"][4] == 1 and of[10]["queue"] == [2, 3]
work = n6 + len(E6)                          # each node taken once, each edge erased once
assert steps == work == 13

# ---- the cycle track: 3 -> 4 -> 5 -> 3
C = TR["cycle"]
Ec = [tuple(e) for e in C["preset"]["value"]["edges"]]
corder, _, cin = kahn(6, Ec)
assert corder == [0, 1, 2] and C["result"]["possible"] is False and cin[3:] == [1, 1, 1]
cf = topo_frames("cycle")
assert cf[-1]["order"] == [0, 1, 2] and cf[-1]["queue"] == []
# the impossible pair (Course Schedule example: [[1,0],[0,1]]): both have indegree 1, the queue starts empty
pair_order, _, pair_in = kahn(2, [(0, 1), (1, 0)])
assert pair_order == [] and pair_in == [1, 1]

# ---- the lists track: five undirected edges -> ten list entries
L = TR["lists"]
E5 = [tuple(e) for e in L["preset"]["value"]["edges"]]
adj = [[] for _ in range(5)]
for a, b in E5:
    adj[a].append(b); adj[b].append(a)
assert adj == L["result"]["adj"] == [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]
lf = []
for fr in L["frames"]:
    lf.append({"at": fr["at"], "edge": fr["vars"]["edge"], "stored": fr["vars"]["stored"], "entries": fr["vars"]["entries"],
               "lists": [[c["key"] for c in b] for b in fr["scene"]["parts"][1]["scene"]["buckets"]],
               "roles": {f'{e["a"]}-{e["b"]}': e["role"] for e in graph_of(gpart(fr))["edges"] if e["role"]}})
assert lf[-1]["entries"] == 2 * len(E5) == 10 and lf[-1]["stored"] == 5

# ---- the lesson page's picture (shape): node 3 has degree 3, list 1 2 4
shape = graph_of(TOPIC["shape"]["scene"]["parts"][0]["scene"])
shape["lists"] = [[c["key"] for c in b] for b in TOPIC["shape"]["scene"]["parts"][1]["scene"]["buckets"]]
assert shape["lists"] == adj and shape["badges"]["3"] == "deg 3" and len(adj[3]) == 3

# ---- slow vs smart: try every order vs Kahn
def valid(p, edges):
    pos = {v: i for i, v in enumerate(p)}
    return all(pos[a] < pos[b] for a, b in edges)
perms = list(itertools.permutations(range(n6)))
good = [list(p) for p in perms if valid(p, E6)]
assert len(perms) == math.factorial(6) == 720
naive = {"orders": len(perms), "valid": len(good), "orders10": math.factorial(10), "kahn": work, "V": n6, "E": len(E6)}
assert naive["orders10"] == 3628800 and naive["valid"] == 5, naive

# a sample of the 720 orders for the "try every order" flicker: every 36th permutation (in itertools order), plus the valid ones
sample = [{"p": list(perms[i]), "ok": valid(perms[i], E6)} for i in range(0, 720, 36)]
naive["sample"] = sample
naive["good"] = good
assert sum(x["ok"] for x in sample) == sum(1 for i in range(0, 720, 36) if valid(perms[i], E6))
# list vs matrix (conceptQuiz[1]): 1,000 nodes, 1,500 edges
cost = {"V": 1000, "E": 1500, "entries": 2 * 1500, "cells": 1000 * 1000}

# ---- the other three tracks: one shot each (their last frames)
others = {}
for t in ("dijkstra", "union-find", "kruskal"):
    fr = TR[t]["frames"][-1]
    others[t] = {"label": TR[t]["label"], "graph": graph_of(gpart(fr)), "result": TR[t]["result"]}
assert TR["dijkstra"]["result"]["dist"] == [0, 3, 1, 8, 9, 14]
assert TR["kruskal"]["result"] == 13
assert TR["union-find"]["result"]["components"] == 1

# ---- traps
# 1. LeetCode's pair [a, b] means "take b first": the arrow b -> a. Course Schedule II's input.
cs2 = TOPIC["examples"][1]
pairs = [[1, 0], [2, 0], [3, 1], [3, 2]]
assert cs2["input"] == "numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]"
right, _, _ = kahn(4, [(b, a) for a, b in pairs])
wrong, _, _ = kahn(4, [(a, b) for a, b in pairs])
assert right == [0, 1, 2, 3] and wrong == [3, 1, 2, 0] and not valid(wrong, [(b, a) for a, b in pairs])
# 2. An undirected edge stored once: node 3's list misses 1 and 2
once = [[] for _ in range(5)]
for a, b in E5:
    once[a].append(b)
assert once[3] == [4] and adj[3] == [1, 2, 4]
# 3. A course with no rules (course 6 of 7): build nodes from the pairs only, and it goes missing
n7 = 7
seen = sorted({x for e in E6 for x in e})
o_missing, _, _ = kahn(len(seen), E6)        # only the six nodes the pairs mention
o_fixed, _, _ = kahn(n7, E6)                 # every node 0..6 gets a list, even an empty one
assert len(o_missing) == 6 < n7 and len(o_fixed) == 7 and 6 in o_fixed
lonely = {"n": n7, "missing": len(o_missing), "fixed": o_fixed}

# ---- self-test: Course Schedule II (four courses: 0 first, 1 and 2, 3 needs both)
st_edges = [(b, a) for a, b in pairs]
st_in = [sum(1 for a, b in st_edges if b == v) for v in range(4)]
st_all = [list(p) for p in itertools.permutations(range(4)) if valid(p, st_edges)]
assert st_in == [0, 1, 1, 2] and st_all == [[0, 1, 2, 3], [0, 2, 1, 3]]

# ---- spot it: the lesson's examples
spot = {"use": [e["title"] for e in TOPIC["examples"]]}
assert spot["use"] == ["Course Schedule", "Course Schedule II", "Find the Town Judge"]


# ---- the valley in s03 (an illustration on the same six villages): two-way roads, one-way roads, a toll road, a loop
world_edges = [(0, 1, False), (0, 2, False), (3, 5, False), (1, 3, True), (1, 4, True), (4, 5, True), (2, 4, False)]
wl = [[] for _ in range(6)]
for a, b, one_way in world_edges:
    wl[a].append(b)
    if not one_way:
        wl[b].append(a)
wl = [sorted(x) for x in wl]
assert (1, 4, True) in world_edges and wl[1] == [0, 3, 4]
world = {"edges": [{"a": a, "b": b, "dir": d} for a, b, d in world_edges], "toll": [2, 4], "loop": [[0, 1], [1, 4], [2, 4], [0, 2]], "lists": wl}

out = {"world": world, "order": {"n": n6, "edges": E6, "frames": of, "result": order, "predict": {"frame": pred["frame"], "prompt": pred["prompt"], "answer": pred["answer"]}},
       "cycle": {"edges": Ec, "frames": cf, "taken": len(corder)},
       "pair": {"indeg": pair_in},
       "lists": {"edges": E5, "frames": lf, "result": adj},
       "shape": shape, "naive": naive, "cost": cost, "others": others,
       "traps": {"pairs": pairs, "right": right, "wrong": wrong, "once3": once[3], "both3": adj[3], "lonely": lonely},
       "selftest": {"edges": st_edges, "indeg": st_in, "orders": st_all},
       "spot": spot,
       "layout": {"order": graph_of(gpart(O["frames"][0]))["nodes"]}}
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(HERE.parent / "scenes" / "data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("ok order", order, "steps", steps, "cycle", corder, "naive", naive, "trap", right, wrong, lonely, "self", st_all)
