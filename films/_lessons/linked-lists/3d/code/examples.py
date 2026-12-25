# Every number on screen in the Linked Lists film comes from this file's output (examples.json) or the site's
# traces in ../../data/<track>/trace.json. Run: python3 examples.py (it asserts its own results against the traces).
import json
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / "data"
tr = {t: json.loads((DATA / t / "trace.json").read_text()) for t in ["traverse", "insert", "delete", "reverse", "merge"]}

class Node:
    def __init__(self, v, nxt=None): self.val, self.next = v, nxt

def build(vals):
    head = None
    for v in reversed(vals): head = Node(v, head)
    return head

def to_list(head, cap=20):
    out, seen = [], set()
    while head is not None and id(head) not in seen and len(out) < cap:
        seen.add(id(head)); out.append(head.val); head = head.next
    return out

# --- traverse (Stage preset): add up 3, 5, 8, 2
TV = tr["traverse"]["preset"]["value"]["values"]
totals, curr, total = [0], build(TV), 0
while curr is not None:
    total += curr.val; totals.append(total); curr = curr.next
assert total == tr["traverse"]["result"] == 18

# --- insert (Stage preset): insert 25 after position 1 in 10, 20, 30, 40
IP = tr["insert"]["preset"]["value"]; IV, POS, NEW = IP["values"], IP["pos"], IP["value"]
head = build(IV); curr, hops = head, 0
for _ in range(POS): curr = curr.next; hops += 1
node = Node(NEW); writes = 0
node.next = curr.next; writes += 1
curr.next = node; writes += 1
ins_result = to_list(head)
assert ins_result == tr["insert"]["result"]
moved_list = 0                                  # no existing node changes place
self_test = head.next.next.val                  # what head.next.next holds after the insert
assert self_test == 25

# --- the same insert in an array (lockers): everything after the slot shifts one locker along
arr = list(IV); idx = POS + 1
shifts = len(arr) - idx                         # 30 and 40 each move one locker
arr.insert(idx, NEW); assert arr == ins_result and shifts == 2
LOCKERS = 10_000                                # the arrays film's corridor
big_shifts = LOCKERS - idx                      # insert at index 2 of 10,000 lockers

# --- the trap: overwrite curr.next first and the rest of the train is lost
head2 = build(IV); c2 = head2.next; n2 = Node(NEW)
c2.next = n2; n2.next = c2.next                 # wrong order: n2.next is n2 itself
reach = to_list(head2)
lost = [v for v in IV if v not in reach]
assert reach == [10, 20, 25] and lost == [30, 40] and n2.next is n2

# --- reading the k-th: array jumps, list walks
K = 999
kth = dict(k=K, array_steps=1, list_hops=K)

# --- the other tracks (presets and results straight from the traces)
others = {t: dict(preset=tr[t]["preset"]["value"], result=tr[t]["result"]) for t in ["delete", "reverse", "merge"]}
assert others["delete"]["result"] == [10, 20, 40] and others["reverse"]["result"] == [4, 3, 2, 1]

shape = [n["value"] for n in json.loads((DATA / "lesson.json").read_text())["shape"]["scene"]["nodes"]] if (DATA / "lesson.json").exists() else [12, 7, 31, 5]

pr = [f for f in tr['insert']['predicts'] if f['tag'] == 'link-order'][0]
link_order = dict(prompt=pr['prompt'], options=pr['options'], answer=pr['answer'])
out = dict(traverse=dict(values=TV, totals=totals, total=total),
           insert=dict(values=IV, pos=POS, value=NEW, hops=hops, writes=writes, result=ins_result, moved=moved_list,
                       array_shifts=shifts, shifted=IV[idx:], lockers=LOCKERS, big_shifts=big_shifts, trace=link_order),
           trap=dict(reach=reach, lost=lost), kth=kth, others=others, shape=shape, self_test=self_test)
(Path(__file__).parent / "examples.json").write_text(json.dumps(out, indent=1))
(Path(__file__).parents[1] / "scenes" / "data.js").write_text(
    "// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print(json.dumps(out))
