# Every number on screen in the Heaps film comes from this file's output (examples.json -> scenes/data.js),
# or from the site's own traces (../data/<track>/trace.json), which this file reads, re-runs and checks.
#   python3 code/examples.py   (from films/_lessons/heaps/3d; it asserts its own results)
import heapq, json, math, random
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"
TOPIC = json.loads((HERE.parent.parent.parent.parent.parent / "content" / "topics" / "heaps.json").read_text()) \
    if (HERE.parent.parent.parent.parent.parent / "content" / "topics" / "heaps.json").exists() else None
TR = {t: json.loads((DATA / t / "trace.json").read_text()) for t in ("push", "pop", "kth-largest")}


def part(fr, kind_title):
    for p in fr["scene"]["parts"]:
        if p["title"].startswith(kind_title):
            return p["scene"]
    raise KeyError(kind_title)


def frames(track):
    """One compact record per trace frame: heap cells, marks by role, pointers, vars."""
    out = []
    for fr in TR[track]["frames"]:
        arr = part(fr, "The same heap")
        rec = {"at": fr["at"], "cells": arr["cells"], "vars": fr["vars"],
               "marks": {str(m["index"]): m["role"] for m in arr.get("marks", [])},
               "ptr": {p["name"]: p["index"] for p in arr.get("pointers", [])}}
        if track == "kth-largest":
            st = part(fr, "The stream")
            rec["stream"] = {str(m["index"]): m["role"] for m in st.get("marks", [])}
        out.append(rec)
    return out


def push_all(values):
    """Push with sift up; returns the array and the number of swaps per push."""
    h, swaps = [], []
    for v in values:
        h.append(v); i, s = len(h) - 1, 0
        while i > 0 and h[(i - 1) // 2] > h[i]:
            p = (i - 1) // 2; h[p], h[i] = h[i], h[p]; i = p; s += 1
        swaps.append(s)
    return h, swaps


def pop_many(h, pops):
    h, out = list(h), []
    for _ in range(pops):
        out.append(h[0]); last = h.pop()
        if h:
            h[0] = last; i = 0
            while True:
                l, r = 2 * i + 1, 2 * i + 2
                if l >= len(h): break
                c = r if r < len(h) and h[r] < h[l] else l
                if h[c] >= h[i]: break
                h[i], h[c] = h[c], h[i]; i = c
    return out, h


# ---- push track (main): 5 3 8 6 2 4 -> 2 3 4 6 5 8
P = TR["push"]
vals = P["preset"]["value"]["values"]
heap, swaps = push_all(vals)
assert heap == P["result"] == [2, 3, 4, 6, 5, 8], heap
assert swaps == [0, 1, 0, 0, 2, 1], swaps
pf = frames("push")
assert pf[-1]["cells"] == heap

# ---- pop track: the trace's starting heap, pop twice
Q = TR["pop"]
qf = frames("pop")
start = qf[0]["cells"]
popped, rest = pop_many(start, Q["preset"]["value"]["pops"])
assert popped == Q["result"] == [2, 3] and rest == qf[-1]["cells"] == [4, 5, 7, 6, 9], (popped, rest)
assert start == [2, 4, 3, 6, 5, 9, 7], start

# ---- k-th largest track: nums, k = 4 -> 4; final heap 4 5 5 6
K = TR["kth-largest"]
kf = frames("kth-largest")
nums, k = K["preset"]["value"]["nums"], K["preset"]["value"]["k"]
assert K["result"] == heapq.nlargest(k, nums)[-1] == 4
assert sorted(kf[-1]["cells"]) == [4, 5, 5, 6] and kf[-1]["cells"][0] == 4

# ---- the lesson page's picture (topic shape): tree and array 2 4 3 9 5 8 6; children of cell 1 are 3 and 4
shape = [2, 4, 3, 9, 5, 8, 6]
if TOPIC:
    assert TOPIC["shape"]["scene"]["parts"][1]["scene"]["cells"] == shape
assert all(shape[(i - 1) // 2] <= shape[i] for i in range(1, len(shape)))
assert (2 * 1 + 1, 2 * 1 + 2) == (3, 4)

# ---- cold open: forty waiting, priority 1 (most urgent) .. 9; ten on the front bench are shown
rnd = random.Random(18)
room = [rnd.randint(3, 9) for _ in range(40)]
room[6] = 4; room[2] = 3
bench = room[:10]
arrival = 2                              # the new card at the desk: more urgent than anyone waiting
assert len(room) == 40 and min(room) > arrival

# ---- slow vs smart: a heap of n cards has floor(log2 n) + 1 levels; a push climbs at most levels - 1 steps
def levels(n): return math.floor(math.log2(n)) + 1
cost = {"n": 40, "levels": levels(40), "climb": levels(40) - 1, "resort": 40,
        "million_levels": levels(10**6), "double_levels": levels(80)}
assert cost == {"n": 40, "levels": 6, "climb": 5, "resort": 40, "million_levels": 20, "double_levels": 7}
# the race: a new card 1 joins a 40-card heap built from the room; count its climb
h40 = []
for v in room: heapq.heappush(h40, v)
hh = list(h40); hh.append(1); i, climb_path = len(hh) - 1, [len(hh) - 1]
while i > 0 and hh[(i - 1) // 2] > hh[i]:
    p = (i - 1) // 2; hh[p], hh[i] = hh[i], hh[p]; i = p; climb_path.append(i)
race = {"heap": h40, "path": climb_path, "swaps": len(climb_path) - 1}
assert race["swaps"] == 5 and climb_path[-1] == 0

# ---- traps: the push result is not sorted (6 before 5); popping gives the order
order, _ = pop_many(heap, len(heap))
assert order == sorted(heap) == [2, 3, 4, 5, 6, 8]
assert heap.index(6) < heap.index(5)
# a max-heap of the same six (C++ default): negate and push
mx = [-x for x in push_all([-v for v in vals])[0]]
assert mx[0] == 8 and all(mx[(i - 1) // 2] >= mx[i] for i in range(1, len(mx)))

# ---- self-test: children of index 3 are 7 and 8; a nine-card heap from the k-th largest track's numbers
st = push_all(nums)[0]
assert (2 * 3 + 1, 2 * 3 + 2) == (7, 8) and len(st) == 9
assert all(st[(i - 1) // 2] <= st[i] for i in range(1, 9))

out = {"push": {"values": vals, "frames": pf, "result": heap, "swaps": swaps},
       "pop": {"frames": qf, "start": start, "popped": popped, "rest": rest},
       "kth": {"nums": nums, "k": k, "frames": kf, "answer": K["result"]},
       "shape": shape, "room": room, "bench": bench, "arrival": arrival,
       "cost": cost, "race": race, "order": order, "maxheap": mx,
       "selftest": {"heap": st, "i": 3, "kids": [7, 8]}}
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(HERE.parent / "scenes" / "data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("ok", heap, popped, rest, cost, race["path"], mx, st)
