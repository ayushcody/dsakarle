"""Every number the Sliding Window film shows that is not read straight from a trace frame.

    python3 code/examples.py      -> code/examples.json and scenes/data.js (asserts everything first)

Sources: content/topics/sliding-window.json (hook, recognise, template) and ../data/<track>/trace.json.
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
DATA = FILM.parent / "data"
fixed = json.loads((DATA / "fixed/trace.json").read_text())
variable = json.loads((DATA / "variable/trace.json").read_text())
norep = json.loads((DATA / "no-repeats/trace.json").read_text())


def max_sum_k(nums, k, shrink_when="more"):
    """The lesson's template (template.pseudocode). shrink_when='atleast' is trap 1 (off by one at the edge)."""
    window, best, left, steps, sums = 0, None, 0, 0, []
    for right in range(len(nums)):
        window += nums[right]; steps += 1
        size = right - left + 1
        if (size > k) if shrink_when == "more" else (size >= k):
            window -= nums[left]; left += 1; steps += 1
        if right - left + 1 == k:
            sums.append(window)
            best = window if best is None else max(best, window)
    return best, steps, sums


def brute_k(nums, k):
    """Re-add every stretch from scratch: (n - k + 1) stretches, k additions each."""
    adds, best, at = 0, None, None
    for s in range(len(nums) - k + 1):
        tot = 0
        for i in range(s, s + k):
            tot += nums[i]; adds += 1
        if best is None or tot > best:
            best, at = tot, s
    return best, at, adds


def min_len(nums, target, loop="while"):
    """Shortest stretch with sum >= target (the variable track). loop='if' is trap 2."""
    left, window, best = 0, 0, 0
    for right in range(len(nums)):
        window += nums[right]
        while window >= target:
            n = right - left + 1
            best = n if best == 0 else min(best, n)
            window -= nums[left]; left += 1
            if loop == "if":
                break
    return best


def min_len_brute(nums, target):
    best = 0
    for i in range(len(nums)):
        for j in range(i, len(nums)):
            if sum(nums[i:j + 1]) >= target:
                best = j - i + 1 if best == 0 else min(best, j - i + 1)
    return best


def longest_unique(s):
    seen, left, best = set(), 0, 0
    for right, ch in enumerate(s):
        while ch in seen:
            seen.discard(s[left]); left += 1
        seen.add(ch); best = max(best, right - left + 1)
    return best


# ---- the cold open: Auntie's 24 hours of orders. Hours 0-6 are the site's own (hook.paragraphs[0]: "4, 7, 3, 9, 12, 8, 5,
# and so on"); hours 7-23 are illustrative values chosen for the film (a lunch and a dinner rush).
HOURS = [4, 7, 3, 9, 12, 8, 5, 6, 10, 14, 11, 9, 7, 8, 13, 17, 21, 19, 15, 10, 6, 4, 3, 2]
assert len(HOURS) == 24
K = 3
b3, at3, adds3 = brute_k(HOURS, K)
s3, steps3, _ = max_sum_k(HOURS, K)
assert (b3, at3, adds3) == (57, 15, 66) and s3 == 57 and steps3 == 3 + 2 * 21 == 45
assert len(HOURS) - K + 1 == 22  # hook: "22 stretches, 3 numbers each, 66 additions"
K12 = 12
b12, at12, adds12 = brute_k(HOURS, K12)
s12, steps12, _ = max_sum_k(HOURS, K12)
assert adds12 == 13 * 12 == 156 and steps12 == 12 + 2 * 12 == 36 and s12 == b12

# the signature (s03): the train passes hours 8.. ; window of 3 trees, three slides
SIG = HOURS[8:15]                      # 10 14 11 9 7 8 13
sig_sums = [sum(SIG[i:i + 3]) for i in range(len(SIG) - 2)]
assert sig_sums[:4] == [35, 34, 27, 24]

# self-test (s10): Auntie's first seven hours (the site's own numbers)
TEST = HOURS[:7]
_, _, test_sums = max_sum_k(TEST, 3)
assert test_sums == [14, 19, 24, 29, 25] and max(test_sums) == 29 and TEST[3:6] == [9, 12, 8]

# ---- the main track (fixed) straight from the trace
fv = fixed["preset"]["value"]
win = lambda w: [w["start"], w["end"]] if w else None
FR = [[f["vars"]["right"], f["vars"]["left"], f["vars"]["window"], f["vars"]["best"], f["at"], win(f["scene"].get("window"))] for f in fixed["frames"]]
best, _, _ = max_sum_k(fv["nums"], fv["k"])
assert best == fixed["result"] == 9 and fv["nums"] == [2, 1, 5, 1, 3, 2]
assert fixed["frames"][4]["predict"]["answer"] == "Expand, then shrink from the left"

# the variable track
vv = variable["preset"]["value"]
VFR = [[f["vars"]["right"], f["vars"]["left"], f["vars"]["window"], f["vars"]["best"], f["at"], win(f["scene"].get("window"))] for f in variable["frames"]]
assert min_len(vv["nums"], vv["target"]) == variable["result"] == 2

# the no-repeats track
NS = norep["preset"]["value"]["s"]
win = lambda w: [w["start"], w["end"]] if w else None
NFR = [[f["vars"]["right"], f["vars"]["left"], f["vars"]["best"], win(f["scene"]["parts"][0]["scene"].get("window"))] for f in norep["frames"]]
assert longest_unique(NS) == norep["result"] == 3

# ---- traps
t1_best, _, t1_sums = max_sum_k(fv["nums"], fv["k"], shrink_when="atleast")
assert t1_best is None and t1_sums == []          # the window never holds 3, best never set
t2 = min_len(vv["nums"], vv["target"], loop="if")
assert t2 == 4                                     # "if" instead of "while": 4, not 2
NEG, NEG_T = [-1, 4, 3], 7
t3 = min_len(NEG, NEG_T)
assert t3 == 0 and min_len_brute(NEG, NEG_T) == 2 and sum(NEG) == 6  # the window misses [4, 3]

out = {
    "hours": HOURS, "k": K, "best3": b3, "best3At": at3, "slow3": adds3, "smart3": steps3,
    "k12": K12, "slow12": adds12, "smart12": steps12, "best12At": at12, "best12": b12,
    "sig": SIG, "sigSums": sig_sums,
    "test": TEST, "testSums": test_sums,
    "nums": fv["nums"], "FR": FR,
    "vnums": vv["nums"], "target": vv["target"], "VFR": VFR,
    "letters": list(NS), "NFR": NFR,
    "trap2": t2, "neg": NEG, "negT": NEG_T,
}
(HERE / "examples.json").write_text(json.dumps(out, indent=1) + "\n")
(FILM / "scenes/data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default "
                                     + json.dumps(out, separators=(",", ":")) + ";\n")
print("ok:", {k: v for k, v in out.items() if not isinstance(v, list)})
