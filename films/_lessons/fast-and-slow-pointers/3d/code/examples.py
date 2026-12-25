# Every number on screen in the Fast & Slow Pointers film comes from this file's output (examples.json) or the site's
# traces in ../../data/<track>/trace.json. Run: python3 examples.py (it asserts its results against the traces).
import json
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / "data"
tr = {t: json.loads((DATA / t / "trace.json").read_text()) for t in ["cycle", "middle", "cycle-start"]}


class Node:
    def __init__(self, v):
        self.val, self.next = v, None


def build(vals, pos=None):
    """A list of vals; if pos is given, the tail links back to index pos (LeetCode's convention)."""
    nodes = [Node(v) for v in vals]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if pos is not None:
        nodes[-1].next = nodes[pos]
    return nodes


def dist(a, b, cap=10**6):
    """Links from a forward to b (None if b can't be reached)."""
    k = 0
    while a is not b:
        a = a.next; k += 1
        if a is None or k > cap:
            return None
    return k


# --- cycle (main track): 3, 2, 0, -4, the tail links back to index 1
CP = tr["cycle"]["preset"]["value"]
cn = build(CP["values"], CP["pos"])
slow = fast = cn[0]
laps, sl, fl, gaps = 0, [slow.val], [fast.val], []
while fast and fast.next:
    slow = slow.next; fast = fast.next.next; laps += 1
    sl.append(slow.val); fl.append(fast.val)
    gaps.append(dist(fast, slow))          # how far fast is behind slow, along the arrows
    if slow is fast:
        break
met = slow is fast
assert met == tr["cycle"]["result"] is True and laps == 3 and slow.val == -4
assert gaps == [2, 1, 0], gaps
# fast's path, link by link (lap 2 runs through -4 and the hidden link back to 2)
fpath = [cn[0].val]
p = cn[0]
for _ in range(laps):
    p = p.next; fpath.append(p.val); p = p.next; fpath.append(p.val)
assert fpath == [3, 2, 0, -4, 2, 0, -4], fpath
pr = {f["frame"]: f for f in tr["cycle"]["predicts"]}
assert pr[7]["answer"] == "n3"             # the predict we use: fast from 2 lands on -4
cycle = dict(values=CP["values"], pos=CP["pos"], laps=laps, slow=sl, fast=fl, fpath=fpath, gaps=gaps, meet=slow.val,
             result=met, predict=dict(prompt=pr[7]["prompt"], answer=-4))

# --- middle: 1..5, and the even case 1..6 (the lesson's example text)
def middle(vals):
    ns = build(vals); s = f = ns[0]; ss, fs = [s.val], [f.val]
    while f and f.next:
        s = s.next; f = f.next.next
        ss.append(s.val); fs.append(f.val if f else None)
    return s.val, ss, fs

mv = tr["middle"]["preset"]["value"]["values"]
m5 = middle(mv)
assert m5 == (3, [1, 2, 3], [1, 3, 5]) and mv[tr["middle"]["result"]] == 3
m6 = middle([1, 2, 3, 4, 5, 6])
assert m6 == (4, [1, 2, 3, 4], [1, 3, 5, None])

# --- cycle start: 4 8 15 16 23 42, tail -> index 2
SP = tr["cycle-start"]["preset"]["value"]
sn = build(SP["values"], SP["pos"])
s = f = sn[0]
while True:
    s = s.next; f = f.next.next
    if s is f:
        break
meet1 = s.val
s = sn[0]; p2s, p2f = [s.val], [f.val]
while s is not f:
    s = s.next; f = f.next; p2s.append(s.val); p2f.append(f.val)
assert meet1 == 23 and s.val == 15 == SP["values"][tr["cycle-start"]["result"]]
assert p2s == [4, 8, 15] and p2f == [23, 42, 15]
cstart = dict(values=SP["values"], pos=SP["pos"], meet=meet1, slow=p2s, fast=p2f, entry=s.val)

# --- slow vs smart: a notebook (hash set) of every stone vs two pointers, on a 10,000-stone track
N, ENTRY = 10_000, 2_500
big = build(list(range(N)), ENTRY)
seen, p, lines = set(), big[0], 0
while p is not None and id(p) not in seen:
    seen.add(id(p)); lines += 1; p = p.next
assert lines == N                           # every stone is written down before the first repeat
s = f = big[0]; steps = 0
while f and f.next:
    s = s.next; f = f.next.next; steps += 1
    if s is f:
        break
assert s is f and steps <= N
notebook = dict(n=N, entry=ENTRY, lines=lines, pointers=2, slow_steps=steps)

# --- trap 1: test fast.next before fast on 1..6 -> fast lands on null and the test crashes
t1 = build([1, 2, 3, 4, 5, 6]); s = f = t1[0]; crash = None
try:
    while f.next and f:                     # the wrong order
        s = s.next; f = f.next.next
except AttributeError:
    crash = dict(slow=s.val, fast=None)
assert crash == dict(slow=4, fast=None)

# --- trap 2: start fast one node ahead -> phase 2 never lands on the same node
t2 = build(SP["values"], SP["pos"]); s, f = t2[0], t2[0].next
while s is not f:
    s = s.next; f = f.next.next
bad_meet = s.val
s = t2[0]; chase = []
for _ in range(12):
    chase.append((s.val, f.val)); s = s.next; f = f.next
assert bad_meet == 16 and all(a != b for a, b in chase)

# --- self-test (the lesson's concept quiz): the middle of 10, 20, 30, 40
st = middle([10, 20, 30, 40])
assert st == (30, [10, 20, 30], [10, 30, None])

out = dict(cycle=cycle, middle=dict(values=mv, result=m5[0], slow=m5[1], fast=m5[2]),
           even=dict(values=[1, 2, 3, 4, 5, 6], result=m6[0], slow=m6[1], fast=m6[2]),
           cstart=cstart, notebook=notebook, trap1=dict(values=[1, 2, 3, 4, 5, 6], **crash),
           trap2=dict(meet=bad_meet, chase=chase[:6]), self_test=dict(values=[10, 20, 30, 40], answer=st[0], slow=st[1], fast=st[2]))
(Path(__file__).parent / "examples.json").write_text(json.dumps(out, indent=1))
(Path(__file__).parents[1] / "scenes" / "data.js").write_text(
    "// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print(json.dumps(out))
