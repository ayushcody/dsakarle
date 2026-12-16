"""Trees film: every number on screen comes from here (or from data/<track>/trace.json, re-checked here).

    python3 code/examples.py      -> code/examples.json and scenes/data.js
"""
import json, sys
from collections import deque
from pathlib import Path

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
DATA = FILM.parent / "data"
dfs_t = json.loads((DATA / "dfs/trace.json").read_text())
lvl_t = json.loads((DATA / "level/trace.json").read_text())
dep_t = json.loads((DATA / "depth/trace.json").read_text())
topic = json.loads((FILM.parents[3] / "content/topics/trees.json").read_text())


class Node:
    def __init__(self, v, l=None, r=None):
        self.val, self.left, self.right = v, l, r


def build(values):
    """LeetCode-style level list -> (root, heap-index layout of real nodes)."""
    if not values or values[0] is None:
        return None, []
    root = Node(values[0]); q = deque([(root, 0, 0, 0)]); i = 1; lay = [{"v": values[0], "d": 0, "p": 0, "parent": None, "side": None}]
    while q and i < len(values):
        n, d, p, k = q.popleft()
        for side in ("left", "right"):
            if i < len(values) and values[i] is not None:
                c = Node(values[i]); setattr(n, side, c)
                cp = 2 * p + (side == "right")
                lay.append({"v": values[i], "d": d + 1, "p": cp, "parent": k, "side": side})
                q.append((c, d + 1, cp, len(lay) - 1))
            i += 1
    return root, lay


def order(root, where):
    out = []
    def go(n):
        if n is None:
            return
        if where == "pre": out.append(n.val)
        go(n.left)
        if where == "in": out.append(n.val)
        go(n.right)
        if where == "post": out.append(n.val)
    go(root)
    return out


def levels(root):
    res, q = [], deque([root] if root else [])
    while q:
        size, lev = len(q), []
        for _ in range(size):
            n = q.popleft(); lev.append(n.val)
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        res.append(lev)
    return res


def depth(n):
    return 0 if n is None else 1 + max(depth(n.left), depth(n.right))


# ---- dfs track (main, pre-order), checked against the trace
DV = dfs_t["preset"]["value"]["values"]
droot, dlay = build(DV)
pre = order(droot, "pre")
assert pre == dfs_t["result"] == [7, 2, 5, 1, 9, 4]
frames = []
for f in dfs_t["frames"]:
    tree = f["scene"]["parts"][0]["scene"]
    ids = {n["id"]: n["value"] for n in tree["nodes"]}
    frames.append({"at": f["at"], "curr": f["vars"]["curr"], "depth": f["vars"]["depth"], "stack": f["vars"]["stack"],
                   "out": f["vars"]["out"], "marks": {str(ids[m["id"]]): m["role"] for m in tree.get("marks", [])}})
assert [f["depth"] for f in frames] == [1, 1, 2, 2, 3, 3, 3, 3, 2, 3, 3, 3, 3, 2, 1, 2, 2, 2, 3, 3, 3, 3, 2, 1, 0, 0]
assert max(f["depth"] for f in frames) == 3
pred = next(p for p in dfs_t["predicts"] if p["frame"] == 8)
assert pred["answer"] == "n4" and frames[8]["out"] == [7, 2, 5]
assert frames[10]["out"] == [7, 2, 5, 1]

# ---- level track (signature), checked against the trace
LV = lvl_t["preset"]["value"]["values"]
lroot, llay = build(LV)
assert levels(lroot) == lvl_t["result"] == [[3], [9, 20], [15, 7]]
lframes = [{"at": f["at"], "curr": f["vars"]["curr"], "size": f["vars"]["size"], "queue": f["vars"]["queue"], "level": f["vars"]["level"]} for f in lvl_t["frames"]]
assert [f["size"] for f in lframes if f["at"] == "level"] == [1, 2, 2]
# the shape scene (s04) is the same tree as the level preset
shape = topic["shape"]["scene"]["nodes"]
assert [n["value"] for n in shape] == [3, 9, 20, 15, 7]

# ---- orders of the shape tree (trap 2): conceptQuiz[1] says in-order is 9, 3, 15, 20, 7
s_pre, s_in, s_post = order(lroot, "pre"), order(lroot, "in"), order(lroot, "post")
assert s_in == [9, 3, 15, 20, 7] and s_pre == [3, 9, 20, 15, 7] and s_post == [9, 15, 7, 20, 3]
assert topic["conceptQuiz"][1]["options"][topic["conceptQuiz"][1]["answer"]] == "9, 3, 15, 20, 7"

# ---- depth track (s08), checked against the trace
assert depth(lroot) == dep_t["result"] == 3
rets = [(f["vars"]["curr"], f["vars"]["ret"]) for f in dep_t["frames"] if f["at"] == "combine"]
assert rets == [(9, 1), (15, 1), (7, 1), (20, 2), (3, 3)]

# ---- trap 1: no null check -> crash at the first leaf's missing child
def dfs_nocheck(n, out):
    out.append(n.val); dfs_nocheck(n.left, out); dfs_nocheck(n.right, out)
o = []
try:
    dfs_nocheck(lroot, o); crash = None
except AttributeError as e:
    crash = str(e)
assert crash == "'NoneType' object has no attribute 'val'" and o == [3, 9]

# ---- trap 3: recursion depth on a chain
LIMIT = sys.getrecursionlimit()
assert LIMIT == 1000
CHAIN = 5000
chain = None
for v in range(CHAIN, 0, -1):
    chain = Node(v, chain)
try:
    depth(chain); deep_err = None
except RecursionError as e:
    deep_err = type(e).__name__
assert deep_err == "RecursionError"
def depth_iter(root):
    best, st = 0, [(root, 1)] if root else []
    while st:
        n, d = st.pop(); best = max(best, d)
        for c in (n.left, n.right):
            if c: st.append((c, d + 1))
    return best
assert depth_iter(chain) == CHAIN

# ---- cost (s07): a perfect tree of 1,023 nodes is 10 levels; the same nodes as a chain are 1,023 levels
N = 1023
perfect_levels = (N + 1).bit_length() - 1
assert 2 ** perfect_levels - 1 == N and perfect_levels == 10
widest = 2 ** (perfect_levels - 1)
assert widest == 512
visits = len(pre)
assert visits == 6

# ---- self-test (s11): a chain of five nodes, each with only a left child -> stack 5 deep
SELF = 5
c5 = None
for v in range(SELF, 0, -1):
    c5 = Node(v, c5)
peak = [0]
def walk(n, d):
    if n is None: return
    peak[0] = max(peak[0], d); walk(n.left, d + 1); walk(n.right, d + 1)
walk(c5, 1)
assert peak[0] == SELF == depth(c5)

# ---- s02: the nesting dolls count back up: the smallest says 1, each bigger doll adds itself
DOLLS = 4
dolls = []
def count(k):
    if k == 1:
        dolls.append(1); return 1
    r = 1 + count(k - 1); dolls.append(r); return r
assert count(DOLLS) == 4 and dolls == [1, 2, 3, 4]

out = {
    "dolls": dolls,
    "dfs_values": DV, "dfs_layout": dlay, "dfs_frames": frames, "dfs_result": pre,
    "predict": {"frame": 8, "out": [7, 2, 5], "answer": 1},
    "lvl_values": LV, "lvl_layout": llay, "lvl_frames": lframes, "lvl_result": levels(lroot),
    "orders": {"pre": s_pre, "in": s_in, "post": s_post},
    "depth_rets": rets, "depth": 3,
    "crash": crash, "crash_out": o, "limit": LIMIT, "chain": CHAIN, "chain_iter": depth_iter(chain),
    "cost": {"n": N, "levels": perfect_levels, "widest": widest, "visits": visits},
    "selftest": SELF,
}
(HERE / "examples.json").write_text(json.dumps(out, indent=1) + "\n")
(FILM / "scenes" / "data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("ok", {k: out[k] for k in ("dfs_result", "lvl_result", "orders", "crash", "limit", "cost", "selftest")})
