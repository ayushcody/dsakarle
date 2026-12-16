# Every number on screen in the Queues film comes from this file's output (examples.json -> scenes/data.js).
# The circular-queue run and the window-max shot are read from the site's own tracer output
# (../data/<track>/trace.json); everything else is computed here and checked against it.
import json
from collections import deque
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"
LESSON = json.load(open(DATA / "lesson.json"))
CIRC = json.load(open(DATA / "circular" / "trace.json"))
WMAX = json.load(open(DATA / "window-max" / "trace.json"))
K = 6

# ---- 1. the circular queue (same rules as the lesson's template), replayed on the Stage preset
class Circ:
    def __init__(self, k):
        self.k, self.buf, self.front, self.back, self.size = k, [None] * k, 0, k - 1, 0
    def enqueue(self, x):
        if self.size == self.k: return "full"
        self.back = (self.back + 1) % self.k; self.buf[self.back] = x; self.size += 1; return "ok"
    def dequeue(self):
        if self.size == 0: return "empty"
        x = self.buf[self.front]; self.buf[self.front] = None
        self.front = (self.front + 1) % self.k; self.size -= 1; return x
    def state(self):
        return dict(cells=list(self.buf), front=self.front, back=self.back, size=self.size)

q = Circ(K)
frames = [dict(op="init", **q.state())]
for op in CIRC["preset"]["value"]["ops"]:
    if op["op"] == "enqueue":
        r = q.enqueue(op["value"]); frames.append(dict(op="enqueue" if r == "ok" else "full", value=op["value"], **q.state()))
    else:
        r = q.dequeue(); frames.append(dict(op="dequeue" if r != "empty" else "empty", served=None if r == "empty" else r, **q.state()))
# check against the site's tracer, frame by frame
assert len(frames) == len(CIRC["frames"])
for mine, theirs in zip(frames, CIRC["frames"]):
    ptr = {p["name"]: p["index"] for p in theirs["scene"]["pointers"]}
    assert mine["cells"] == theirs["scene"]["cells"], (mine, theirs["scene"]["cells"])
    assert (mine["front"], mine["back"], mine["size"]) == (ptr["front"], ptr["back"], theirs["vars"]["size"])
    assert mine["op"] == theirs["at"] or (mine["op"] == "init" and theirs["at"] == "init")
final = q.state()                                    # [3, 7, 2, 9, 5, 8], front 1, back 0, size 6

# the "full vs empty" trap: frames 3 (empty) and 10 (full) have the same markers
assert (frames[3]["front"], frames[3]["back"]) == (frames[10]["front"], frames[10]["back"]) == (1, 0)
assert frames[3]["size"] == 0 and frames[10]["size"] == 6

# ---- 2. the self-test: from the full belt, dequeue once, then enqueue 6 (the refused job tries again)
served = q.dequeue(); after1 = q.state()
r = q.enqueue(6); after2 = q.state()
selftest = dict(start=final, served=served, after_dequeue=after1, enqueue=6, result=r, after_enqueue=after2)
assert served == 7 and after1["front"] == 2 and r == "ok" and after2["back"] == 1 and after2["cells"][1] == 6

# ---- 3. the printer hook: 20 jobs in boxes 0..19; slide everyone left after each job vs move a marker
N = 20
def slide_cost(n):
    jobs, moves, per = list(range(1, n + 1)), 0, []
    while jobs:
        jobs.pop(0); m = len(jobs); moves += m; per.append(m)   # everyone behind slides one box left
    return moves, per
slide_total, slide_per = slide_cost(N)
assert slide_per[0] == 19 and slide_total == 190
marker_total = N                                    # front moves once per printed job
big = 1000
slide_big = slide_cost(big)[0]; assert slide_big == big * (big - 1) // 2 == 499500

# Python check of the same claim: list.pop(0) shifts, deque.popleft does not (timing not shown on screen)
dq = deque(range(1, N + 1)); assert [dq.popleft() for _ in range(3)] == [1, 2, 3]

# ---- 4. the lesson's own picture (shape) and the window-max track
shape = LESSON["shape"]["scene"]
assert shape["cells"] == [8, 3, None, 2, 7, 5]
sp = {p["name"]: p["index"] for p in shape["pointers"]}; assert (sp["front"], sp["back"]) == (3, 1)
# order of the shape's line, oldest first: front 3 -> 4 -> 5 -> 0 -> back 1
order = [(sp["front"] + j) % K for j in range(5)]; assert order[-1] == sp["back"]

nums, k = WMAX["preset"]["value"]["nums"], WMAX["preset"]["value"]["k"]
def window_max(a, k):
    d, out = deque(), []
    for i, x in enumerate(a):
        if d and d[0] <= i - k: d.popleft()
        while d and a[d[-1]] < x: d.pop()
        d.append(i)
        if i >= k - 1: out.append(a[d[0]])
    return out
wm = window_max(nums, k); assert wm == WMAX["result"] == [3, 3, 5, 5, 6, 7]
wframes = []
for f in WMAX["frames"]:
    p0, p1 = f["scene"]["parts"][0]["scene"], f["scene"]["parts"][1]["scene"]
    wframes.append(dict(at=f.get("at"), window=p0.get("window"), deque=f["vars"]["deque"], out=f["vars"]["out"], i=f["vars"]["i"]))

out = dict(K=K, frames=frames, final=final, selftest=selftest,
           printer=dict(n=N, firstSlide=slide_per[0], slideTotal=slide_total, markerTotal=marker_total, slidePer=slide_per,
                        big=big, slideBig=slide_big, markerBig=big),
           shape=dict(cells=shape["cells"], front=sp["front"], back=sp["back"], order=order,
                      callouts=LESSON["shape"]["callouts"]),
           wmax=dict(nums=nums, k=k, out=wm, frames=wframes),
           examples=[e["title"] for e in LESSON["examples"]])
json.dump(out, open(HERE / "examples.json", "w"), indent=1)
(HERE.parent / "scenes" / "data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
for f in frames: print(f)
print("final", final); print("selftest", selftest); print("printer", slide_total, marker_total, slide_big); print("wmax", wm)
