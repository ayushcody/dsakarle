# Every number and bracket string on screen in the Stacks film comes from this file's output (examples.json),
# or straight from the site's traces in ../data/<track>/trace.json (checked against this code below).
#   python3 code/examples.py   (run from films/_lessons/stacks/3d; it asserts its own results)
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"
trace = lambda t: json.loads((DATA / t / "trace.json").read_text())

# ---------------------------------------------------------------- push & pop (Stage track push-pop)
def run_ops(ops):
    st, reads, log = [], [], []
    for o in ops:
        if o["op"] == "push":
            st.append(o["value"]); log.append(dict(op=f"push {o['value']}", items=list(st), read=None))
        elif o["op"] == "pop":
            v = st.pop() if st else None; reads.append(v); log.append(dict(op="pop", items=list(st), read=v, underflow=v is None))
        else:  # peek
            v = st[-1] if st else None; reads.append(v); log.append(dict(op="peek", items=list(st), read=v))
    return reads, log

pp = trace("push-pop")
OPS = pp["preset"]["value"]["ops"]
reads, oplog = run_ops(OPS)
assert reads == pp["result"] == [7, 3, 1, 3, None]

# ---------------------------------------------------------------- brackets (Stage track parentheses)
PAIR = {")": "(", "]": "[", "}": "{"}
def check(s):
    """The stack way. Returns (valid, log, reads, reason)."""
    st, log = [], []
    for i, ch in enumerate(s):
        if ch in "([{":
            st.append(ch); log.append(dict(i=i, ch=ch, act="push", stack=list(st)))
        else:
            if not st or st[-1] != PAIR[ch]:
                log.append(dict(i=i, ch=ch, act="mismatch", stack=list(st), top=st[-1] if st else None))
                return False, log, i + 1, "mismatch"
            st.pop(); log.append(dict(i=i, ch=ch, act="pop", stack=list(st)))
    if st:
        log.append(dict(i=len(s), act="leftover", stack=list(st)))
        return False, log, len(s), "leftover"
    return True, log, len(s), "empty"

def slow(s):
    """The slow way: scan from the start for a matching pair side by side, rub it out, start again. Counts characters read."""
    s, reads = list(s), 0
    while True:
        found = False
        for i in range(len(s) - 1):
            reads += 1
            if s[i] in "([{" and PAIR.get(s[i + 1]) == s[i]:
                del s[i:i + 2]; found = True; break
        if not found:
            reads += 1 if len(s) == 1 else 0
            return len(s) == 0, reads

def slow_log(s):
    """The same slow way, as a list of passes: (characters read in this pass, index of the pair rubbed out or None)."""
    s, log = list(s), []
    while True:
        for i in range(len(s) - 1):
            if s[i] in "([{" and PAIR.get(s[i + 1]) == s[i]:
                log.append(dict(reads=i + 1, at=i, left="".join(s[:i] + s[i + 2:]))); del s[i:i + 2]; break
        else:
            if s: log.append(dict(reads=max(1, len(s) - 1), at=None, left="".join(s)))
            return log

def counts_balance(s):
    return all(s.count(o) == s.count(c) for c, o in PAIR.items())

WRONG, RIGHT, LEFTOVER = "([)]", "([])", "(()"        # ([)] is conceptQuiz[1] in content/topics/stacks.json
TEST = trace("parentheses")["preset"]["value"]["s"]   # the Stage preset, used as the self-test
assert TEST == "{[()]}()" and check(TEST)[0] is True and trace("parentheses")["result"] is True
assert check(WRONG)[0] is False and check(WRONG)[3] == "mismatch" and counts_balance(WRONG)
assert check(RIGHT)[0] is True and check(LEFTOVER)[0] is False and check(LEFTOVER)[3] == "leftover"

RACE = "(((([[]]))))"                                  # 12 characters, nested: the slow way's bad case
ok_s, slow_reads = slow(RACE); ok_f, _, fast_reads, _ = check(RACE)
assert ok_s and ok_f and fast_reads == len(RACE)
BIG = "(" * 500 + ")" * 500                            # 1,000 characters
big_slow = slow(BIG)[1]
assert slow(WRONG)[0] is False and slow(TEST)[0] is True
assert sum(p["reads"] for p in slow_log(RACE)) == slow_reads

# ---------------------------------------------------------------- the shape picture and the other tracks
topic = json.loads((HERE.parents[4] / "content/topics/stacks.json").read_text())
SHAPE = topic["shape"]["scene"]
assert SHAPE["items"] == [4, 9, 2] and SHAPE["incoming"]["value"] == 6
mono = trace("monotonic"); rect = trace("largest-rectangle")
TEMPS = mono["preset"]["value"]["temps"]; HEIGHTS = rect["preset"]["value"]["heights"]

def daily(temps):
    ans, st = [0] * len(temps), []
    for i, x in enumerate(temps):
        while st and temps[st[-1]] < x:
            j = st.pop(); ans[j] = i - j
        st.append(i)
    return ans

def largest(h):
    best, st = 0, []
    for i, x in enumerate(h + [0]):
        while st and h[st[-1]] > x:
            j = st.pop(); left = st[-1] + 1 if st else 0; best = max(best, h[j] * (i - left))
        st.append(i)
    return best

assert daily(TEMPS) == mono["result"] and largest(HEIGHTS) == rect["result"] == 10
assert min(HEIGHTS[2:4]) * 2 == 10   # the best rectangle: bars 2 to 3, height 5 (trace frame 15)
# day 6 (76) pops day 5 (72) and day 2 (75)
POPPED_BY_76 = [5, 2]
WAITING_BEFORE_76 = [2, 5]           # the stack of day indices just before day 6 (trace frame 17)
assert mono["frames"][17]["vars"]["top"] == 5 and daily(TEMPS)[5] == 1 and daily(TEMPS)[2] == 4

# ---------------------------------------------------------------- the canteen and the editor (story props)
UNDO = ["type a word", "delete a line", "paste a song"]   # hook.question: type, delete, paste; Ctrl+Z undoes paste, then delete
PLATES = 5                                                # Arjun wants the bottom (blue) one: 4 plates come off first

out = dict(ops=OPS, oplog=oplog, reads=reads, shape=SHAPE,
           wrong=dict(s=WRONG, log=check(WRONG)[1]), right=dict(s=RIGHT, log=check(RIGHT)[1]),
           leftover=dict(s=LEFTOVER, log=check(LEFTOVER)[1]), test=dict(s=TEST, log=check(TEST)[1], valid=True),
           race=dict(s=RACE, n=len(RACE), slow=slow_reads, slowLog=slow_log(RACE), fast=fast_reads, bigN=len(BIG), bigSlow=big_slow, bigFast=len(BIG)),
           temps=TEMPS, daily=daily(TEMPS), popped76=POPPED_BY_76, waiting76=WAITING_BEFORE_76, bestSpan=[2, 3], bestH=5, heights=HEIGHTS, best=10, undo=UNDO, plates=PLATES)
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(HERE.parent / "scenes/data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("reads", reads); print("race", RACE, "slow", slow_reads, "fast", fast_reads, "| 1000 chars slow", big_slow)
for k in ("wrong", "right", "leftover", "test"): print(k, out[k]["s"], [(e["ch"] if "ch" in e else "", e["act"]) for e in out[k]["log"]])
