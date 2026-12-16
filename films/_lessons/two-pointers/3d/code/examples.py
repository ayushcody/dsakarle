# Every number on screen in the Two Pointers film comes from this file's output (examples.json -> scenes/data.js).
# It reads the site's own tracer frames (../../data/<track>/trace.json) and re-derives every value, asserting they agree.
import itertools, json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"
tr = lambda t: json.loads((DATA / t / "trace.json").read_text())
C, S, K = tr("converging"), tr("same-direction"), tr("container")
topic = json.loads((HERE.parents[4] / "content/topics/two-pointers.json").read_text())


def converging(nums, target, both=False, allow_equal=False):
    """The lesson's pair-sum walk. Returns the list of steps and the answer (0-based) or None.
    both=True is trap 1 (move both pointers on a miss); allow_equal=True is trap 3 (loop while left <= right)."""
    l, r, steps = 0, len(nums) - 1, []
    while (l <= r) if allow_equal else (l < r):
        s = nums[l] + nums[r]
        if s == target:
            steps.append(dict(l=l, r=r, sum=s, move="found"))
            return steps, [l, r]
        move = "both" if both else ("left" if s < target else "right")
        steps.append(dict(l=l, r=r, sum=s, move=move))
        if move in ("left", "both"):
            l += 1
        if move in ("right", "both"):
            r -= 1
    return steps, None


# ---- the hook and the main track: nums = [1,2,4,6,8,10,15], target 18
nums, target = C["preset"]["value"]["nums"], C["preset"]["value"]["target"]
assert nums == [1, 2, 4, 6, 8, 10, 15] and target == 18
assert "$18" in topic["hook"]["question"] and "1, 2, 4, 6, 8, 10, 15" in topic["hook"]["question"]
n = len(nums)
steps, ans = converging(nums, target)
assert ans == [4, 5] and [a + 1 for a in ans] == C["result"] == [5, 6]
# the trace's compare frames are exactly our checks, in order
cmp_frames = [f for f in C["frames"] if f["at"] == "compare"]
assert [(f["vars"]["left"], f["vars"]["right"], f["vars"]["total"]) for f in cmp_frames] == [(s["l"], s["r"], s["sum"]) for s in steps]
checks = len(steps)
assert checks == 6
predict_frames = [p["frame"] for p in C["predicts"]]
PF = 5                                   # the first "too big": 4 + 15 = 19 -> right moves
assert PF in predict_frames and C["frames"][PF]["predict"]["answer"].startswith("Move right")
pred = C["frames"][PF]["predict"]

# ---- every pair (the grid) and the slow way
pairs = list(itertools.combinations(range(n), 2))
assert len(pairs) == n * (n - 1) // 2 == 21
brute_checks = pairs.index((4, 5)) + 1   # try (0,1), (0,2), ... in order until 8 + 10
assert brute_checks == 19
hundred = 100 * 99 // 2
assert hundred == 4950
# each miss rules out a whole row (left value) or column (right value) of the grid
alive, collapse = set(pairs), []
for s in steps[:-1]:
    gone = sorted(p for p in alive if (s["l"] in p) if s["move"] == "left") if s["move"] == "left" else sorted(p for p in alive if s["r"] in p)
    alive -= set(gone)
    collapse.append(dict(drop=s["l"] if s["move"] == "left" else s["r"], kind="row" if s["move"] == "left" else "col", cells=gone))
assert alive == {(4, 5)} and [len(c["cells"]) for c in collapse] == [6, 5, 4, 3, 2]
# the idea scene: the 1 with its best partner (15) still falls short, so all 6 of its pairs go
assert nums[0] + nums[-1] == 16 < target and len(collapse[0]["cells"]) == 6

# ---- traps
both_steps, both_ans = converging(nums, target, both=True)
assert both_ans is None and [(s["l"], s["r"], s["sum"]) for s in both_steps] == [(0, 6, 16), (1, 5, 12), (2, 4, 12)]
meet = both_steps[-1]["l"] + 1          # they meet on index 3 (the 6)
assert nums[meet] == 6
# unsorted: the same seven prices, shuffled; the walk throws the 10 away and misses 8 + 10
shuffled = [10, 1, 4, 8, 2, 6, 15]
assert sorted(shuffled) == nums
un_steps, un_ans = converging(shuffled, target)
assert un_ans is None and un_steps[1]["move"] == "left" and shuffled[un_steps[1]["l"]] == 10
assert any(shuffled[i] + shuffled[j] == target for i, j in itertools.combinations(range(n), 2))
# one item twice: target 30; with left <= right the walk pairs 15 with itself
same_steps, same_ans = converging(nums, 30, allow_equal=True)
assert same_ans == [6, 6]
ok_steps, ok_ans = converging(nums, 30)
assert ok_ans is None

# ---- the other tracks
dd = S["preset"]["value"]["nums"]
uniq = sorted(set(dd))
assert S["result"] == len(uniq) == 5 and S["frames"][-1]["scene"]["cells"][:5] == uniq
writes = [dict(slow=f["vars"]["slow"], v=f["scene"]["cells"][f["vars"]["slow"]]) for f in S["frames"] if f["at"] == "write"]
h = K["preset"]["value"]["heights"]
best = max((j - i) * min(h[i], h[j]) for i, j in itertools.combinations(range(len(h)), 2))
assert best == K["result"] == 49
kwalk = [dict(l=f["vars"]["left"], r=f["vars"]["right"], area=f["vars"]["area"], best=f["vars"]["best"]) for f in K["frames"] if f["at"] == "measure"]

# ---- self-test (conceptQuiz[1]): [1, 3, 5, 8], target 10, 1 + 8 = 9 -> left moves to 3
q = topic["conceptQuiz"][1]
st_nums, st_target = [1, 3, 5, 8], 10
assert "[1, 3, 5, 8]" in q["question"] and "10" in q["question"] and q["options"][q["answer"]] == "Left moves forward to 3."
st_steps, _ = converging(st_nums, st_target)
assert st_steps[0]["sum"] == 9 and st_steps[0]["move"] == "left" and st_nums[1] == 3

out = dict(nums=nums, target=target, steps=steps, answer=ans, answer1=C["result"], checks=checks,
           predict=dict(frame=PF, prompt=pred["prompt"], options=pred["options"], answer=pred["answer"]),
           pairs=pairs, bruteChecks=brute_checks, hundred=hundred, hundredMax=99, collapse=collapse,
           both=dict(steps=both_steps, meet=meet), unsorted=dict(nums=shuffled, steps=un_steps),
           same=dict(target=30, steps=same_steps),
           dedupe=dict(nums=dd, result=S["result"], writes=writes), container=dict(h=h, best=best, walk=kwalk),
           selftest=dict(nums=st_nums, target=st_target, sum=9, next=1),
           examples=[e["title"] for e in topic["examples"]])
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(HERE.parent / "scenes" / "data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("ok", json.dumps(dict(steps=steps, collapse=[(c['kind'], c['drop']) for c in collapse], unsorted=un_steps, kwalk=kwalk[:3])))
