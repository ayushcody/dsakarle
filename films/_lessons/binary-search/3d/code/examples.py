"""Binary Search film: every number on screen comes from here (or from data/<track>/trace.json, re-checked here).

    python3 code/examples.py      -> code/examples.json and scenes/data.js
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
DATA = FILM.parent / "data"
find = json.loads((DATA / "find/trace.json").read_text())
bound = json.loads((DATA / "boundary/trace.json").read_text())


def classic(nums, target):
    """lo/hi/mid states of the closed-range search (the 'find' track); returns (index or -1, steps)."""
    lo, hi, steps = 0, len(nums) - 1, []
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        steps.append({"lo": lo, "hi": hi, "mid": mid, "v": nums[mid]})
        if nums[mid] == target:
            return mid, steps
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    steps.append({"lo": lo, "hi": hi, "mid": None, "v": None})
    return -1, steps


def first_true(nums, target, buggy=False, cap=12):
    """Half-open [lo, hi) lower bound. buggy=True writes lo = mid (the infinite-loop trap)."""
    lo, hi, steps = 0, len(nums), []
    while lo < hi and len(steps) < cap:
        mid = lo + (hi - lo) // 2
        steps.append({"lo": lo, "hi": hi, "mid": mid, "v": nums[mid]})
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid if buggy else mid + 1
    return lo, steps, lo < hi


# ---- find track (the Stage preset), checked against the trace
F = find["preset"]["value"]
nums, target = F["nums"], F["target"]
idx, steps = classic(nums, target)
assert idx == find["result"] == 5
tr = [(f["vars"]["lo"], f["vars"]["hi"], f["vars"]["mid"]) for f in find["frames"] if f["at"] == "mid"]
assert tr == [(s["lo"], s["hi"], s["mid"]) for s in steps], (tr, steps)
gauge = [f["gauge"]["value"] for f in find["frames"]]
assert gauge == [9, 9, 9, 4, 4, 4, 1, 1, 1, 1]
linear_looks = nums.index(target) + 1
assert linear_looks == 6 and len(steps) == 3
pred = find["predicts"][0]
assert pred["frame"] == 2 and pred["answer"] == "Right half"

# ---- boundary track, checked against the trace
B = bound["preset"]["value"]
bnums, btarget = B["nums"], B["target"]
bidx, bsteps, _ = first_true(bnums, btarget)
assert bidx == bound["result"] == 2
btr = [(f["vars"]["lo"], f["vars"]["hi"], f["vars"]["mid"]) for f in bound["frames"] if f["at"] == "mid"]
assert btr == [(s["lo"], s["hi"], s["mid"]) for s in bsteps]
flips = [v >= btarget for v in bnums]
assert flips == [False, False] + [True] * 7  # monotonic: flips once

# ---- the game: 1..100, "is it more than m?", secret 78 follows the hook's chain 100 50 25 13 7 4 2 1
SECRET = 78
lo, hi, game = 1, 100, []
while lo < hi:
    m = (lo + hi) // 2
    yes = SECRET > m
    game.append({"q": m, "yes": yes, "lo": lo, "hi": hi})
    lo, hi = (m + 1, hi) if yes else (lo, m)
    game[-1].update({"nlo": lo, "nhi": hi, "left": hi - lo + 1})
assert lo == hi == SECRET
sizes = [100] + [g["left"] for g in game]
assert sizes == [100, 50, 25, 13, 7, 4, 2, 1], sizes  # the site's hook.aha chain
# 7 questions are always enough: worst case over every secret
def questions(s):
    a, b, k = 1, 100, 0
    while a < b:
        m = (a + b) // 2; k += 1
        a, b = (m + 1, b) if s > m else (a, m)
    return k
assert max(questions(s) for s in range(1, 101)) == 7

# ---- slow vs smart: worst-case looks, one by one vs halving (closed-range search, target absent at the far end)
def worst_binary(n):
    import math
    return math.floor(math.log2(n)) + 1
race = [{"n": n, "linear": n, "binary": worst_binary(n)} for n in (100, 1000, 1_000_000)]
assert [r["binary"] for r in race] == [7, 10, 20]
# brute-force check of the binary worst case for 100 and 1000
for n in (100, 1000):
    arr = list(range(0, 2 * n, 2))
    worst = max(len([s for s in classic(arr, t)[1] if s["mid"] is not None]) for t in range(-1, 2 * n + 1))
    assert worst == worst_binary(n), (n, worst)

# ---- traps
# 1) unsorted: the same nine numbers, shuffled; the search drops the half that holds 23
unsorted = [38, 23, 2, 56, 16, 72, 5, 12, 8]
assert sorted(unsorted) == nums
u_idx, u_steps = classic(unsorted, 23)
assert u_idx == -1 and unsorted.index(23) == 1 and u_steps[0]["mid"] == 4 and u_steps[0]["v"] == 16
# 2) lo = mid: stuck forever (boundary preset)
_, loop_steps, stuck = first_true(bnums, btarget, buggy=True, cap=8)
assert stuck and loop_steps[-1] == loop_steps[-2] == {"lo": 1, "hi": 2, "mid": 1, "v": 3}
# 3) overflow: Java int addition wraps (two's complement)
INT_MAX = 2**31 - 1
olo, ohi = 1_500_000_000, 2_000_000_000
wrapped = ((olo + ohi + 2**31) % 2**32) - 2**31
java_mid = int(wrapped / 2)  # Java division truncates toward zero
safe_mid = olo + (ohi - olo) // 2
assert olo + ohi > INT_MAX and wrapped == -794_967_296 and java_mid == -397_483_648 and safe_mid == 1_750_000_000

# ---- self-test: a thousand sorted numbers, at most how many looks?
chain, n = [1000], 1000
while n > 1:
    n = (n + 1) // 2
    chain.append(n)
assert chain == [1000, 500, 250, 125, 63, 32, 16, 8, 4, 2, 1] and len(chain) - 1 == 10 == worst_binary(1000)
assert 2**10 == 1024

out = {
    "nums": nums, "target": target, "steps": steps, "found": idx, "linear_looks": linear_looks,
    "frames": [{"lo": f["vars"]["lo"], "hi": f["vars"]["hi"], "mid": f["vars"]["mid"], "at": f["at"],
                "window": f["scene"].get("window"), "marks": f["scene"].get("marks", []),
                "gauge": f["gauge"]["value"], "note": (f["scene"].get("annotations") or [{}])[0].get("text")} for f in find["frames"]],
    "predict": {"prompt": "Where can 23 still be?", "options": pred["options"], "answer": pred["answer"]},
    "bnums": bnums, "btarget": btarget, "bsteps": bsteps, "bfound": bidx, "flips": flips,
    "secret": SECRET, "game": game, "sizes": sizes,
    "race": race,
    "unsorted": unsorted, "u_steps": u_steps,
    "loop": loop_steps[-3:],
    "overflow": {"lo": olo, "hi": ohi, "max": INT_MAX, "wrapped": wrapped, "java_mid": java_mid, "safe_mid": safe_mid},
    "selftest": chain,
}
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(FILM / "scenes/data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("ok:", "game", [(g["q"], g["yes"]) for g in game], "race", race, "loop", loop_steps[-3:])
