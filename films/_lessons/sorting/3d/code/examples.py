# Every number on screen in the Sorting film comes from this file's output (examples.json -> scenes/data.js),
# or from the site's own traces (../data/<track>/trace.json), which this file re-runs and checks.
#   python3 code/examples.py   (from films/_lessons/sorting/3d; it asserts its own results)
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"
TR = {t: json.loads((DATA / t / "trace.json").read_text()) for t in ("insertion", "merge", "bubble", "selection", "quick", "heap")}


def insertion(nums):
    """Insertion sort that counts comparisons (key vs left card) and slides (a card moves one slot right)."""
    a, comps, slides = list(nums), 0, 0
    for i in range(1, len(a)):
        key, j = a[i], i - 1
        while j >= 0:
            comps += 1
            if a[j] > key:
                a[j + 1] = a[j]; slides += 1; j -= 1
            else:
                break
        a[j + 1] = key
    return a, comps, slides


def merge_sort(nums):
    """Top-down merge sort (ties go left) that counts comparisons and records each level's runs."""
    a, comps, levels = list(nums), [0], {}

    def rec(lo, hi, depth):
        if lo >= hi:
            levels.setdefault(depth, []).append(a[lo:hi + 1]); return
        mid = (lo + hi) // 2
        rec(lo, mid, depth + 1); rec(mid + 1, hi, depth + 1)
        i, j, out = lo, mid + 1, []
        while i <= mid and j <= hi:
            comps[0] += 1
            if a[i] <= a[j]: out.append(a[i]); i += 1
            else: out.append(a[j]); j += 1
        out += a[i:mid + 1] + a[j:hi + 1]
        a[lo:hi + 1] = out
        levels.setdefault(depth, []).append(list(out))

    rec(0, len(a) - 1, 0)
    return a, comps[0], [levels[d] for d in sorted(levels)]


def quick_comps(nums):
    """Lomuto quick sort with the last number as pivot; returns comparisons (j vs pivot)."""
    a, c = list(nums), [0]

    def rec(lo, hi):
        if lo >= hi: return
        p, i = a[hi], lo
        for j in range(lo, hi):
            c[0] += 1
            if a[j] < p: a[i], a[j] = a[j], a[i]; i += 1
        a[i], a[hi] = a[hi], a[i]
        rec(lo, i - 1); rec(i + 1, hi)

    rec(0, len(a) - 1)
    return a, c[0]


# 1. Main track (insertion): the Stage preset, a hand of six cards
ins = TR["insertion"]
HAND = ins["preset"]["value"]["nums"]
srt, comps, slides = insertion(HAND)
assert HAND == [5, 2, 4, 6, 1, 3] and srt == ins["result"] == [1, 2, 3, 4, 5, 6]
frames = [dict(at=f["at"], cells=f["scene"]["cells"], **f["vars"]) for f in ins["frames"]]
assert sum(f["at"] == "compare" for f in frames) == comps == 12
assert sum(f["at"] == "shift" for f in frames) == slides == 9
PREDICT = 8  # key 4, left card 2: the first time the answer is "place" (the stopping rule)
pr = next(p for p in ins["predicts"] if p["frame"] == PREDICT)
assert pr["answer"] == "Place the key here" and frames[8]["key"] == 4 and frames[8]["cells"][0] == 2
per_key = {}
for f in frames:
    if f["at"] == "shift": per_key[f["key"]] = per_key.get(f["key"], 0) + 1
assert per_key == {2: 1, 4: 1, 1: 4, 3: 3}

# 2. The lesson page's picture (topic "shape"): nums 2 4 7 9 _ 3, j at 3, key = 5 held aside
SHAPE = dict(cells=[2, 4, 7, 9, None, 3], j=3, key=5, hand=[0, 3])

# 3. Merge track: eight numbers; three levels of halving; the final merge of 2 4 5 7 with 1 2 3 6
mg = TR["merge"]
EIGHT = mg["preset"]["value"]["nums"]
msrt, mcomps, mlevels = merge_sort(EIGHT)
assert EIGHT == [5, 2, 4, 7, 1, 3, 2, 6] and msrt == mg["result"]
assert mlevels[2] == [[2, 5], [4, 7], [1, 3], [2, 6]] and mlevels[1] == [[2, 4, 5, 7], [1, 2, 3, 6]] and mlevels[0] == [msrt]
mf = mg["frames"]
assert mf[37]["at"] == "merge" and mf[37]["scene"]["parts"][0]["scene"]["cells"] == [2, 4, 5, 7, 1, 2, 3, 6]
assert mf[46]["scene"]["parts"][1]["scene"]["cells"] == [1, 2, 2, 3, 4, 5, 6, 7]
assert "tie" in mf[39]["say"]  # left 2 and right 2 tie: the left one goes first (stable)
TAKES = []
L, R = [2, 4, 5, 7], [1, 2, 3, 6]
i = j = 0
while i < 4 and j < 4:
    if L[i] <= R[j]: TAKES.append(["L", L[i]]); i += 1
    else: TAKES.append(["R", R[j]]); j += 1
TAKES += [["L", v] for v in L[i:]] + [["R", v] for v in R[j:]]
assert [v for _, v in TAKES] == msrt and TAKES[1] == ["L", 2]
_, ins8c, ins8s = insertion(EIGHT)

# 4. The hook at scale (site hook: n x n / 4 moves, ~250 billion; a billion moves a second -> over four minutes;
#    n log2 n ~ 20 million; about 20 levels). Average inversions of a shuffled list = n(n - 1) / 4.
N = 1_000_000
slow = N * (N - 1) // 4
fast = round(N * math.log2(N))
levels = math.ceil(math.log2(N))
assert 249e9 < slow < 251e9 and 19.9e6 < fast < 20e6 and levels == 20
slow_s, fast_s = slow / 1e9, fast / 1e9
assert slow_s > 240 and fast_s < 0.021  # "over four minutes" vs "a fiftieth of a second"
ten = 10 * 9 / 4  # ten cards: about 22 moves on average, "a few dozen"

# 5. Trap: quick sort with the last number as pivot, on an already sorted list of 8 -> 8 x 7 / 2 = 28 comparisons
qk = TR["quick"]
qsrt, qcomp_preset = quick_comps(qk["preset"]["value"]["nums"])
assert qsrt == qk["result"]
_, qcomp_sorted = quick_comps(list(range(1, 9)))
assert qcomp_sorted == 28 and qcomp_preset < qcomp_sorted

# 6. The other tracks (one shot each), straight from their traces
def cells_of(f):
    sc = f["scene"]
    return sc["cells"] if sc.get("kind") == "array" else next(p["scene"]["cells"] for p in sc["parts"] if p["scene"].get("kind") == "array")
OTHER = {t: dict(preset=TR[t]["preset"]["value"]["nums"], result=TR[t]["result"], label=TR[t]["label"],
                 frames=[dict(at=f["at"], cells=cells_of(f)) for f in TR[t]["frames"]]) for t in ("bubble", "selection", "quick", "heap")}
for t in OTHER: assert OTHER[t]["frames"][-1]["cells"] == OTHER[t]["result"]
assert OTHER["bubble"]["preset"] == [5, 1, 4, 2, 8] and TR["bubble"]["frames"][20]["at"] == "early"
assert OTHER["quick"]["preset"] == [4, 7, 1, 6, 2, 8, 3, 5] and TR["quick"]["frames"][9]["scene"]["cells"] == [4, 1, 2, 3, 5, 8, 6, 7]

# 7. Self-test: a hand already in order, 1..6 -> 0 slides, 5 comparisons (insertion sort's best case, O(n))
_, st_c, st_s = insertion([1, 2, 3, 4, 5, 6])
assert st_s == 0 and st_c == 5

# 8. Cold open: Tara's ten cards (a fixed shuffle, only for the picture) and what sorting them costs
CARDS = [7, 3, 9, 1, 10, 4, 8, 2, 6, 5]
_, c10, s10 = insertion(CARDS)

out = dict(
    hand=HAND, frames=frames, comps=comps, slides=slides, predict=dict(frame=PREDICT, prompt=pr["prompt"], answer=pr["answer"]),
    perKey=per_key, shape=SHAPE,
    eight=EIGHT, mergeLevels=mlevels, mergeComps=mcomps, takes=TAKES, ins8=dict(comps=ins8c, slides=ins8s),
    big=dict(n=N, slow=slow, fast=fast, levels=levels, slowS=slow_s, fastS=fast_s), ten=ten,
    quick=dict(sorted8=qcomp_sorted, preset=qcomp_preset), other=OTHER,
    selftest=dict(hand=[1, 2, 3, 4, 5, 6], comps=st_c, slides=st_s),
    cards=dict(cards=CARDS, comps=c10, slides=s10),
)
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(HERE.parent / "scenes" / "data.js").write_text(
    "// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("insertion", HAND, "->", srt, "comps", comps, "slides", slides, "per key", per_key)
print("merge levels", mlevels, "comps", mcomps, "| insertion on the same 8:", ins8c, "comps", ins8s, "slides")
print("million: slow", slow, f"({slow_s:.0f} s)", "fast", fast, f"({fast_s:.4f} s)", "levels", levels, "| ten cards avg", ten)
print("quick comps: preset", qcomp_preset, "sorted 8", qcomp_sorted)
print("self-test", st_c, "comps", st_s, "slides | ten cards", CARDS, c10, s10)
