"""Tries film ("The Signpost Trail"): every number on screen comes from here, or from data/<track>/trace.json
(re-checked here).

    python3 code/examples.py      -> code/examples.json and scenes/data.js
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
DATA = FILM.parent / "data"
TR = {k: json.loads((DATA / f"{k}/trace.json").read_text()) for k in ("insert", "autocomplete", "word-or-prefix")}


class Node:
    def __init__(self, prefix=""):
        self.prefix, self.kids, self.word = prefix, {}, False


def insert(root, w):
    """The lesson's insert. Returns (nodes created, letters that rode on an existing edge)."""
    node, made, shared = root, 0, 0
    for ch in w:
        if ch not in node.kids:
            node.kids[ch] = Node(node.prefix + ch)
            made += 1
        else:
            shared += 1
        node = node.kids[ch]
    node.word = True
    return made, shared


def build(words):
    root = Node()
    for w in words:
        insert(root, w)
    return root


def walk(root, text):
    """Follow text from the root: (node reached or None, steps taken)."""
    node, steps = root, 0
    for ch in text:
        if ch not in node.kids:
            return None, steps
        node, steps = node.kids[ch], steps + 1
    return node, steps


def below(node):
    """Depth-first, children in sorted order: (nodes visited, words found)."""
    seen, found = 0, []
    def dfs(n):
        nonlocal seen
        seen += 1
        if n.word:
            found.append(n.prefix)
        for ch in sorted(n.kids):
            dfs(n.kids[ch])
    dfs(node)
    return seen, found


def count(n):
    return 1 + sum(count(c) for c in n.kids.values())


def layout(root, order=None):
    """Tidy layout: leaves get x = 0, 1, 2 ... left to right; a parent sits over the middle of its children.
    Returns [{id, prefix, ch, d, x, p, term}] in pre-order."""
    out, nxt = [], [0]
    def go(n, d, p):
        rec = {"id": "t-" + n.prefix, "prefix": n.prefix, "ch": n.prefix[-1:] or None, "d": d, "x": None,
               "p": None if p is None else "t-" + p.prefix, "term": n.word}
        out.append(rec)
        keys = order(n) if order else sorted(n.kids)
        xs = [go(n.kids[k], d + 1, n) for k in keys]
        if xs:
            rec["x"] = (min(xs) + max(xs)) / 2
        else:
            rec["x"] = nxt[0]; nxt[0] += 1
        return rec["x"]
    go(root, 0, None)
    return out


# ---------------------------------------------------------------- the Stage's insert track (main), re-run
ins = TR["insert"]
words = ins["preset"]["value"]["words"]
assert words == ["cat", "car", "card", "dog"]
root = Node()
made = shared = 0
for w in words:
    m, s = insert(root, w); made += m; shared += s
letters = sum(len(w) for w in words)
assert count(root) == ins["result"]["nodes"] == 9
assert (letters, made, shared) == (13, 8, 5)
assert ins["frames"][-1]["say"].startswith("All 4 words stored: 13 letters typed, 8 nodes made, 5 letters rode on shared edges")
# the site's own child order (edgeLabels) from the last frame, so the picture matches the Stage
last = {n["id"]: n for n in ins["frames"][-1]["scene"]["nodes"]}
site_order = lambda n: last["t-" + n.prefix]["edgeLabels"]
LAY = layout(root, site_order)
for r in LAY:
    assert last[r["id"]]["terminal"] == r["term"], r
# the frames, compact: what each frame shows
def compact(fr):
    s = fr["scene"]
    return {"at": fr["at"], "nodes": [n["id"] for n in s["nodes"]],
            "marks": {m["id"]: m["role"] for m in s["marks"]},  # later marks win (collect frames list a node twice)
            "edges": {e["to"]: e["role"] for e in s["edgeMarks"]},
            "ptr": s["pointers"][0]["target"] if s["pointers"] else None,
            "term": [n["id"] for n in s["nodes"] if n["terminal"]],
            "vars": fr["vars"]}
INS_FRAMES = [compact(f) for f in ins["frames"]]
assert [f["vars"]["nodes"] for f in INS_FRAMES][:11] == [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4]
pred = next(p for p in ins["predicts"] if p["frame"] == 11)
assert pred["answer"] == "Yes: reuse it"
# per word: the frame where it starts, nodes after it
starts = [i for i, f in enumerate(INS_FRAMES) if f["at"] == "start"]
assert starts == [0, 11, 20, 31]
nodes_after = [INS_FRAMES[i - 1]["vars"]["nodes"] for i in starts[1:]] + [INS_FRAMES[-1]["vars"]["nodes"]]
assert nodes_after == [4, 5, 6, 9]

# ---------------------------------------------------------------- autocomplete and word-or-prefix tracks
ac = TR["autocomplete"]
node, steps = walk(root, "car")
seen, found = below(node)
assert ac["result"]["words"] == found == ["car", "card"] and steps == 3 and seen == 2
assert "Reaching \"car\" took 3 steps, then we visited 2 nodes" in ac["frames"][-1]["say"]
AC_FRAMES = [compact(f) for f in ac["frames"]]
wp = TR["word-or-prefix"]
node, steps = walk(root, "ca")
assert node is not None and not node.word and wp["result"]["found"] is False and steps == 2
_, under_ca = below(node)
assert under_ca == ["car", "card", "cat"]
WP_FRAMES = [compact(f) for f in wp["frames"]]
# the careless search (path only) would say true
careless = node is not None
assert careless is True

# ---------------------------------------------------------------- hook: a toy hash files car, card, cardigan apart
def toy_hash(w, buckets=8):
    h = 0
    for ch in w:
        h = (h * 31 + ord(ch)) % 1_000_003
    return h % buckets
HOOK_WORDS = ["car", "card", "cardigan"]
HOOK_BUCKETS = {w: toy_hash(w) for w in HOOK_WORDS}
assert len(set(HOOK_BUCKETS.values())) == 3, HOOK_BUCKETS  # three different buckets

# ---------------------------------------------------------------- signature: Tara's bigger word list
DICT = ["bag", "bat", "bell", "bus",
        "cab", "can", "cap", "car", "card", "cardigan", "cargo", "carpet", "carrot", "cart", "cat",
        "desk", "dog", "door", "dot",
        "ship", "sock", "star", "sun"]
assert len(DICT) == len(set(DICT)) == 23
big = build(DICT)
car, steps = walk(big, "car")
seen_car, car_words = below(car)
assert steps == 3
assert car_words == ["car", "card", "cardigan", "cargo", "carpet", "carrot", "cart"]
assert car_words == sorted(w for w in DICT if w.startswith("car"))
BIG_LAY = layout(big)
scan_checks = len(DICT)          # the scan asks every word "do you start with car?"
# doubling the list (made-up words that don't start with car) leaves the walk at 3 steps
big2 = build(DICT + [w + "x" if not w.startswith("car") else "z" + w for w in DICT])
assert walk(big2, "car")[1] == 3
SIG = {"words": DICT, "n": len(DICT), "nodes": count(big), "layout": BIG_LAY, "path": ["t-", "t-c", "t-ca", "t-car"],
       "car_words": car_words, "steps": steps, "visited": seen_car, "scan": scan_checks,
       "below": sorted(r["id"] for r in BIG_LAY if r["prefix"].startswith("car"))}
assert len(SIG["below"]) == seen_car
# the order the listing walk visits the nodes below car (depth-first, letters in order)
order = []
def dfs_ids(n):
    order.append("t-" + n.prefix)
    for ch in sorted(n.kids):
        dfs_ids(n.kids[ch])
dfs_ids(car)
assert len(order) == seen_car and order[0] == "t-car"
SIG["dfs"] = order
SIG["scan_hits"] = [i for i, w in enumerate(DICT) if w.startswith("car")]
assert len(SIG["scan_hits"]) == 7

# ---------------------------------------------------------------- trap 3: the same four words in a hash set (toy hash, 8 buckets)
SET_BUCKETS = {w: toy_hash(w) for w in words}

# ---------------------------------------------------------------- trap 2: memory with an array of 26 per node
slots = count(root) * 26
used = count(root) - 1  # one used slot per edge
assert (slots, used) == (234, 8)

# ---------------------------------------------------------------- self-test: insert cat then car (conceptQuiz[0])
st = build(["cat", "car"])
assert count(st) == 5
ST = {"words": ["cat", "car"], "nodes": count(st), "layout": layout(st, lambda n: sorted(n.kids, reverse=True)),
      "order": ["t-", "t-c", "t-ca", "t-cat", "t-car"]}

OUT = {
    "insert": {"words": words, "layout": LAY, "frames": INS_FRAMES, "letters": letters, "made": made, "shared": shared,
               "nodes": count(root), "starts": starts, "nodes_after": nodes_after,
               "anchors": ins["anchors"], "predict": {"frame": 11, "prompt": pred["prompt"], "options": pred["options"], "answer": pred["answer"]}},
    "autocomplete": {"frames": AC_FRAMES, "anchors": ac["anchors"], "query": "car", "words": ac["result"]["words"], "steps": 3, "visited": 2},
    "wordprefix": {"frames": WP_FRAMES, "query": "ca", "found": False, "under": under_ca},
    "hook": {"words": HOOK_WORDS, "buckets": HOOK_BUCKETS, "nb": 8, "suggest": ["car", "card", "cardigan"]},
    "sig": SIG,
    "hashset": {"buckets": SET_BUCKETS, "nb": 8},
    "memory": {"nodes": count(root), "slots": slots, "used": used, "empty": slots - used, "letters": letters},
    "selftest": ST,
    "tooltree": {"layout": [{"id": "n0", "d": 0, "x": 1.5, "p": None, "ch": None, "term": False},
                            {"id": "n1", "d": 1, "x": 0.5, "p": "n0", "ch": None, "term": False},
                            {"id": "n2", "d": 1, "x": 2.5, "p": "n0", "ch": None, "term": False},
                            {"id": "n3", "d": 2, "x": 0, "p": "n1", "ch": None, "term": False},
                            {"id": "n4", "d": 2, "x": 1, "p": "n1", "ch": None, "term": False},
                            {"id": "n5", "d": 2, "x": 2, "p": "n2", "ch": None, "term": False},
                            {"id": "n6", "d": 2, "x": 3, "p": "n2", "ch": None, "term": False}], "walk": ["n0", "n2", "n5"]},
    "tools": {"word": "card", "prefixes": ["c", "ca", "car"]},
}
(HERE / "examples.json").write_text(json.dumps(OUT, indent=1))
(FILM / "scenes" / "data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default "
                                         + json.dumps(OUT, separators=(",", ":")) + ";\n")
print("ok", {"nodes": count(root), "sig_nodes": SIG["nodes"], "car_words": len(car_words), "visited": seen_car,
             "buckets": HOOK_BUCKETS, "memory": (slots, used), "selftest": ST["nodes"],
             "sig_leaves": sum(1 for r in BIG_LAY if not any(q["p"] == r["id"] for q in BIG_LAY)),
             "sig_depth": max(r["d"] for r in BIG_LAY)})
