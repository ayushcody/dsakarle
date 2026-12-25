# Every number on screen in the Recursion film comes from this file's output (examples.json -> scenes/data.js),
# or straight from the site's traces in ../data/<track>/trace.json (checked against this code below).
#   python3 code/examples.py   (run from anywhere; it asserts its own results)
import json, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"
trace = lambda t: json.loads((DATA / t / "trace.json").read_text())
sys.setrecursionlimit(10000)

# ---------------------------------------------------------------- the hook: count the dolls
DOLLS = 4                       # the fair's set: four dolls, like fact(4)'s four calls
def count(doll):
    """doll = how many are nested inside it, counting itself; we only ever look one level down."""
    if doll == 1:               # the tiniest doll does not open: "just me, 1"
        return 1, [1]
    inner, said = count(doll - 1)
    return 1 + inner, said + [1 + inner]
total, said = count(DOLLS)
assert total == 4 and said == [1, 2, 3, 4]

# ---------------------------------------------------------------- factorial (Stage track factorial, preset fact(4))
fa = trace("factorial")
N = fa["preset"]["value"]["n"]
log = []
def fact(n, depth=1):
    log.append(("call", n, depth))
    if n <= 1:
        log.append(("base", n, depth)); return 1
    smaller = fact(n - 1, depth + 1)
    log.append(("return", n, n * smaller, smaller)); return n * smaller
assert N == 4 and fact(N) == fa["result"] == 24
returns = [(n, r, s) for k, n, r, s in [x for x in log if x[0] == "return"]]
assert returns == [(2, 2, 1), (3, 6, 2), (4, 24, 6)]
max_depth = max(d for k, n, d in [x for x in log if x[0] == "call"])
assert max_depth == 4 == max(f["gauge"]["value"] for f in fa["frames"])
# the predict pause: frame 6 (fact(1) was just called: base case or recurse?)
pf = next(p for p in fa["predicts"] if p["frame"] == 6)
assert pf["answer"] == "Base case: return 1"
# the stack at each trace frame (names, bottom first), from the trace itself
stacks = []
for f in fa["frames"]:
    lab = {c["id"]: c["label"] for c in f["scene"]["calls"]}
    stacks.append([lab[i] for i in f["scene"]["stack"]])
assert stacks[6] == ["fact(4)", "fact(3)", "fact(2)", "fact(1)"] and stacks[11] == []

# ---------------------------------------------------------------- subsets by take / skip (Stage track subsets, [1, 2, 3])
su = trace("subsets")
NUMS = su["preset"]["value"]["nums"]
def subsets(nums, limit=None, undo=True):
    res, path, events = [], [], []
    def explore(i):
        if i == len(nums):
            res.append(path[:]); events.append(("save", list(path))); return
        if limit is None or len(path) < limit:
            path.append(nums[i]); events.append(("take", nums[i], list(path)))
            explore(i + 1)
            if undo:
                path.pop(); events.append(("undo", nums[i], list(path)))
        else:
            events.append(("prune", nums[i], list(path)))
        events.append(("skip", nums[i], list(path)))
        explore(i + 1)
    explore(0)
    return res, events
subs, sub_events = subsets(NUMS)
assert subs == su["result"] and len(subs) == 8 == 2 ** len(NUMS)
pr = trace("prune")
pruned, prune_events = subsets(pr["preset"]["value"]["nums"], limit=pr["preset"]["value"]["limit"])
assert pruned == pr["result"] and len(pruned) == 7 and [1, 2, 3] not in pruned
# trap: forget to unchoose -> the path stays dirty
dirty, _ = subsets(NUMS, undo=False)
assert dirty[0] == [1, 2, 3] and dirty[1] == [1, 2, 3]   # the second answer should be [1, 2] but 3 is still on the path

# ---------------------------------------------------------------- n-queens (Stage track n-queens, 4 queens)
nq = trace("n-queens")
def queens(n):
    cols = []
    def ok(r, c): return all(c != cc and abs(c - cc) != r - rr for rr, cc in enumerate(cols))
    def place(r):
        if r == n: return True
        for c in range(n):
            if ok(r, c):
                cols.append(c)
                if place(r + 1): return True
                cols.pop()
        return False
    place(0); return cols
assert queens(4) == nq["result"] == [1, 3, 0, 2]

# ---------------------------------------------------------------- fib: plain vs memo (Stage track memoization, fib(5))
me = trace("memoization")
def fib_plain(k, cnt):
    cnt[0] += 1
    return k if k < 2 else fib_plain(k - 1, cnt) + fib_plain(k - 2, cnt)
def fib_memo(k, memo, cnt):
    cnt[0] += 1
    if k < 2: return k
    if k in memo: return memo[k]
    memo[k] = fib_memo(k - 1, memo, cnt) + fib_memo(k - 2, memo, cnt); return memo[k]
def calls(n):
    a, b = [0], [0]; v1 = fib_plain(n, a); v2 = fib_memo(n, {}, b); assert v1 == v2; return v1, a[0], b[0]
F5, plain5, memo5 = calls(5)
assert F5 == me["result"] == 5 and plain5 == 15 and memo5 == 9 == me["frames"][-1]["gauge"]["value"]
F30, plain30, memo30 = calls(30)
assert (F30, plain30, memo30) == (832040, 2692537, 59)
# the plain fib(5) call tree (each node: k, parent index), drawn in s07; how often each k is solved
tree = []
def build(k, parent):
    i = len(tree); tree.append({"k": k, "p": parent})
    if k >= 2: build(k - 1, i); build(k - 2, i)
build(5, -1)
assert len(tree) == 15 and sum(1 for x in tree if x["k"] == 3) == 2 and sum(1 for x in tree if x["k"] == 2) == 3
# memo order: which calls the memo version makes (k, hit?)
memo_calls = []
def fm(k, memo):
    hit = k >= 2 and k in memo; memo_calls.append({"k": k, "hit": hit})
    if k < 2: return k
    if hit: return memo[k]
    memo[k] = fm(k - 1, memo) + fm(k - 2, memo); return memo[k]
fm(5, {})
assert len(memo_calls) == 9 and [c["k"] for c in memo_calls if c["hit"]] == [2, 3]

# ---------------------------------------------------------------- the self-test: how tall does the stack get for fact(4)?
SELF = {"q": "fact(4)", "answer": max_depth, "stack": stacks[6]}

out = {
    "dolls": DOLLS, "said": said,
    "fact": {"n": N, "result": 24, "returns": returns, "maxDepth": max_depth, "stacks": stacks,
             "says": [f["say"] for f in fa["frames"]], "at": [f["at"] for f in fa["frames"]], "predictFrame": 6},
    "nums": NUMS, "subsets": subs, "subEvents": sub_events,
    "prune": {"limit": pr["preset"]["value"]["limit"], "result": pruned, "events": prune_events},
    "dirty": dirty[:2],
    "queens": nq["result"],
    "fib": {"n": 5, "value": F5, "plain": plain5, "memo": memo5, "tree": tree, "memoCalls": memo_calls,
            "big": {"n": 30, "value": F30, "plain": plain30, "memo": memo30}},
    "selfTest": SELF,
    "pythonLimit": 1000,
}
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(HERE.parent / "scenes" / "data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("ok", len(subs), "subsets;", plain5, "vs", memo5, "calls; fib(30):", plain30, "vs", memo30)
