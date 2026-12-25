"""BST film ("Higher or Lower Doors"): every number on screen comes from here, or from data/<track>/trace.json (re-checked here).

    python3 code/examples.py      -> code/examples.json and scenes/data.js
"""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
DATA = FILM.parent / "data"
TR = {k: json.loads((DATA / f"{k}/trace.json").read_text()) for k in ("search", "insert", "delete")}


class Node:
    def __init__(self, v):
        self.v, self.l, self.r = v, None, None


def insert(root, v):
    """The lesson's insert (equal goes right). Returns (root, path of values compared)."""
    node, path = Node(v), []
    if root is None:
        return node, path
    cur, parent = root, None
    while cur:
        path.append(cur.v)
        parent, cur = cur, (cur.l if v < cur.v else cur.r)
    if v < parent.v:
        parent.l = node
    else:
        parent.r = node
    return root, path


def build(vals):
    root = None
    for v in vals:
        root, _ = insert(root, v)
    return root


def search(root, key):
    """Values compared, and whether the key was found."""
    path, cur = [], root
    while cur:
        path.append(cur.v)
        if key == cur.v:
            return path, True
        cur = cur.l if key < cur.v else cur.r
    return path, False


def size(n):
    return 0 if n is None else 1 + size(n.l) + size(n.r)


def height(n):  # links on the longest root-to-leaf path (lesson glossary)
    return -1 if n is None else 1 + max(height(n.l), height(n.r))


def levels(n):  # nodes on the longest path
    return height(n) + 1


def inorder(n):
    return [] if n is None else inorder(n.l) + [n.v] + inorder(n.r)


def layout(root):
    """Each node: value, depth, in-order rank (its x), parent value, side."""
    out, rank = [], {v: i for i, v in enumerate(inorder(root))}
    def go(n, d, par, side):
        if n is None:
            return
        out.append({"v": n.v, "d": d, "x": rank[n.v], "p": par, "side": side})
        go(n.l, d + 1, n.v, "L"); go(n.r, d + 1, n.v, "R")
    go(root, 0, None, None)
    return out


def possible_counts(root, key):
    """How many nodes can still hold the key after each compare (the trace's gauge)."""
    counts, cur = [size(root)], root
    while cur and cur.v != key:
        cur = cur.l if key < cur.v else cur.r
        counts.append(size(cur))
    return counts


def balanced(vals):
    """Insertion order that builds a perfectly balanced tree from a sorted list (middle first, level by level)."""
    order, q = [], [(0, len(vals) - 1)]
    while q:
        lo, hi = q.pop(0)
        if lo > hi:
            continue
        m = (lo + hi) // 2
        order.append(vals[m]); q += [(lo, m - 1), (m + 1, hi)]
    return order


# ---------------------------------------------------------------- s01 hook: a sorted list slides, a chain flips
names = ["Anil", "Bela", "Chitra", "Dev", "Esha", "Farah", "Gopal", "Hari"]
assert names == sorted(names)
new = "Divya"
pos = sum(1 for n in names if n < new)
after_names = sorted(names + [new])
hook = {"names": names, "new": new, "pos": pos, "slides": len(names) - pos, "after": after_names, "flips_to_hari": after_names.index("Hari") + 1}
assert hook["slides"] == 4 and hook["flips_to_hari"] == 9

# ---------------------------------------------------------------- s02 tools: a binary tree (trees), halving (binary search)
tools = {"halving": [16, 8, 4, 2, 1]}

# ---------------------------------------------------------------- s03 idea: fifteen doors, find 11
doors15 = build(balanced(list(range(1, 16))))
assert inorder(doors15) == list(range(1, 16)) and levels(doors15) == 4
p15, ok = search(doors15, 11)
assert ok and p15 == [8, 12, 10, 11]
idea = {"nodes": layout(doors15), "key": 11, "path": p15, "possible": possible_counts(doors15, 11)}
assert idea["possible"] == [15, 7, 3, 1]

# ---------------------------------------------------------------- s04 name it: the lesson's shape (8; 3, 10; 1, 6, 14)
shape_vals = [8, 3, 10, 1, 6, 14]
shape = build(shape_vals)
topic = json.loads((FILM.parents[3] / "content/topics/bst.json").read_text())
sn = {n["id"]: n for n in topic["shape"]["scene"]["nodes"]}
assert [sn[i]["value"] for i in ("n0", "n1", "n2", "n3", "n4", "n5")] == [8, 3, 10, 1, 6, 14]
name_it = {"nodes": layout(shape), "inorder": inorder(shape)}
assert name_it["inorder"] == [1, 3, 6, 8, 10, 14]

# ---------------------------------------------------------------- s05 the Search track (trace re-run)
sp = TR["search"]["preset"]["value"]
stree = build(sp["values"])
spath, sfound = search(stree, sp["key"])
assert sp["values"] == [8, 3, 10, 1, 6, 14, 4, 7, 13] and sp["key"] == 6
assert sfound and spath == [8, 3, 6] and TR["search"]["result"] is True
gauges = [f["gauge"]["value"] for f in TR["search"]["frames"]]
assert gauges == [9, 9, 5, 5, 3, 3, 1]
assert possible_counts(stree, 6) + [1] == [9, 5, 3, 1]  # the last 1 is the found node itself
pred = TR["search"]["predicts"][0]
assert pred["frame"] == 1 and pred["answer"] == "Go left"
search_d = {"values": sp["values"], "key": sp["key"], "nodes": layout(stree), "path": spath, "gauges": gauges,
            "frames": [{"at": f["at"], "curr": f["vars"]["curr"], "marks": {m["id"]: m["role"] for m in f["scene"].get("marks") or []},
                        "say": f["say"]} for f in TR["search"]["frames"]],
            "ids": {n["id"]: n["value"] for n in TR["search"]["frames"][0]["scene"]["nodes"]},
            "predict": {"prompt": pred["prompt"], "options": pred["options"], "answer": pred["answer"]}}
assert len(stree.v.__class__.__name__) and inorder(stree) == sorted(sp["values"])

# ---------------------------------------------------------------- s06 signature: 1,023 doors, find 701
N = 1023
big = build(balanced(list(range(1, N + 1))))
assert size(big) == N and levels(big) == 10 and inorder(big)[:3] == [1, 2, 3]
bpath, bok = search(big, 701)
assert bok and len(bpath) == 10
bcounts = possible_counts(big, 701)
assert bcounts == [1023, 511, 255, 127, 63, 31, 15, 7, 3, 1]
dirs = ["L" if 701 < v else "R" for v in bpath[:-1]]
signature = {"n": N, "levels": 10, "key": 701, "path": bpath, "counts": bcounts, "dirs": dirs, "checked": len(bpath)}

# ---------------------------------------------------------------- s07 slow vs smart, for 1,023 entries (worst cases)
race = {"n": N,
        "list": {"find": math.floor(math.log2(N)) + 1, "add": N},    # binary search on a sorted list; adding at the front slides every name
        "chain": {"find": N, "add": 1},                               # flip card by card; one link once you are there
        "tree": {"find": levels(big), "add": levels(big)}}            # one path of doors, then one new link
assert race["list"]["find"] == 10 and race["tree"]["find"] == 10

# ---------------------------------------------------------------- s08 the other tracks: insert 7, delete 3
ip = TR["insert"]["preset"]["value"]
itree = build(ip["values"])
itree, ipath = insert(itree, ip["val"])
assert ip["values"] == [8, 3, 10, 1, 6, 14] and ip["val"] == 7 and ipath == [8, 3, 6]
assert inorder(itree) == TR["insert"]["result"] == [1, 3, 6, 7, 8, 10, 14] or sorted(TR["insert"]["result"]) == inorder(itree)
dp = TR["delete"]["preset"]["value"]
dtree = build(dp["values"])
assert dp["values"] == [8, 3, 10, 1, 6, 4, 7, 14, 13] and dp["key"] == 3
dnode = dtree.l
assert dnode.v == 3 and dnode.l and dnode.r
s = dnode.r
while s.l:
    s = s.l
assert s.v == 4
after = sorted(set(dp["values"]) - {3})
assert after == [1, 4, 6, 7, 8, 10, 13, 14]
other = {"insert": {"values": ip["values"], "val": ip["val"], "path": ipath, "parent": 6, "side": "R",
                    "nodes": layout(itree), "after": inorder(itree)},
         "delete": {"values": dp["values"], "key": 3, "succ": 4, "succ_path": [6, 4], "nodes": layout(build(dp["values"])), "after": after}}

# ---------------------------------------------------------------- s09 traps
# 1) validate by checking only the parent: [5,4,6,null,null,3,7]
vt = {"v": 5, "l": {"v": 4}, "r": {"v": 6, "l": {"v": 3}, "r": {"v": 7}}}
def parent_ok(n):
    ok = True
    if n.get("l"): ok &= n["l"]["v"] < n["v"] and parent_ok(n["l"])
    if n.get("r"): ok &= n["r"]["v"] > n["v"] and parent_ok(n["r"])
    return ok
def range_ok(n, lo=None, hi=None, bad=None):
    if n is None: return True
    if (lo is not None and n["v"] <= lo) or (hi is not None and n["v"] >= hi):
        bad.append({"v": n["v"], "lo": lo, "hi": hi}); return False
    return range_ok(n.get("l"), lo, n["v"], bad) and range_ok(n.get("r"), n["v"], hi, bad)
bad = []
assert parent_ok(vt) and not range_ok(vt, bad=bad) and bad == [{"v": 3, "lo": 5, "hi": 6}]
# 2) sorted input makes a chain
chain = build([1, 2, 3, 4, 5])
assert levels(chain) == 5 and height(chain) == 4 and search(chain, 5)[0] == [1, 2, 3, 4, 5]
bal5 = build(balanced([1, 2, 3, 4, 5]))
assert levels(bal5) == 3
def layout_dict(n):
    vals = []
    def ino(m):
        if m: ino(m.get("l")); vals.append(m["v"]); ino(m.get("r"))
    ino(n)
    rank = {v: i for i, v in enumerate(vals)}  # x = in-order position (the picture, not the values)
    out = []
    def go(m, d, par, side):
        if not m: return
        out.append({"v": m["v"], "d": d, "x": rank[m["v"]], "p": par, "side": side})
        go(m.get("l"), d + 1, m["v"], "L"); go(m.get("r"), d + 1, m["v"], "R")
    go(n, 0, None, None)
    return out
traps = {"validate": {"tree": [5, 4, 6, None, None, 3, 7], "bad": bad[0], "nodes": layout_dict(vt)},
         "skew": {"vals": [1, 2, 3, 4, 5], "levels": 5, "find5": 5, "balanced_levels": levels(bal5), "nodes": layout(chain), "bnodes": layout(bal5), "border": balanced([1, 2, 3, 4, 5])},
         "cut": {"node": 3, "children": [1, 6], "succ": 4}}

# ---------------------------------------------------------------- s11 self-test: find 13 in the Stage's tree
tpath, tok = search(stree, 13)
assert tok and tpath == [8, 10, 14, 13]
selftest = {"key": 13, "path": tpath, "compares": len(tpath)}

out = {"hook": hook, "tools": tools, "idea": idea, "name": name_it, "search": search_d, "signature": signature,
       "race": race, "other": other, "traps": traps, "selftest": selftest}
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(FILM / "scenes/data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("ok:", "idea", p15, idea["possible"], "| search", spath, gauges, "| sig", bpath, bcounts, "| race", race, "| selftest", tpath)
