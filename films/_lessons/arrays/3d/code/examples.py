# Every number on screen in the Arrays film comes from this file's output (examples.json -> scenes/data.js).
# It reads the site's own tracer frames (../data/<track>/trace.json) and re-derives every value, asserting they agree.
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"
tr = lambda t: json.loads((DATA / t / "trace.json").read_text())
A, I, D, S = tr("access"), tr("insert"), tr("delete"), tr("search")

# ---- access (main track): nums = [7,3,9,4,1], base 1000, 4 bytes per box, read index 3
nums = A["preset"]["value"]["nums"]; i = A["preset"]["value"]["i"]
base, size = A["frames"][0]["scene"]["addresses"]["base"], A["frames"][0]["scene"]["addresses"]["size"]
addr = lambda k: base + k * size
assert A["frames"][2]["vars"]["address"] == addr(i) == 1012
assert A["frames"][3]["vars"]["value"] == nums[i] == A["result"] == 4
pred = A["frames"][1]["predict"]
assert pred["answer"] == str(addr(i))

# ---- insert: put 8 at index 2; shift from the back
ip = I["preset"]["value"]; arr = list(ip["nums"]); cap = I["frames"][0]["gauge"]["max"]
moves = []
for j in range(len(arr), ip["index"], -1):          # j from size down to i+1: nums[j] = nums[j-1]
    moves.append({"from": j - 1, "to": j, "v": arr[j - 1]})
ins = arr[:ip["index"]] + [ip["value"]] + arr[ip["index"]:]
assert ins == I["result"] and len(moves) == 3
assert [f["vars"]["j"] for f in I["frames"] if f["at"] == "shift"] == [m["to"] for m in moves]

# ---- delete: remove index 1; slide left from the front
dp = D["preset"]["value"]; arr = list(dp["nums"])
dmoves = [{"from": j + 1, "to": j, "v": arr[j + 1]} for j in range(dp["index"], len(arr) - 1)]
dele = arr[:dp["index"]] + arr[dp["index"] + 1:]
assert dele == D["result"] and len(dmoves) == 3

# ---- search: look for 4, left to right
target = S["frames"][0]["vars"]["target"]
checks = next(k for k, v in enumerate(nums) if v == target) + 1
assert checks == 4 and S["frames"][-1]["gauge"]["value"] in (checks, checks)

# ---- the corridor (the lesson hook: 10,000 songs, song 7,342 -> 10,000 lockers, locker 7,342)
N, GOAL, NEAR = 10000, 7342, 3
count_steps = {k: k for k in (NEAR, GOAL)}   # counting from the door passes k lockers before locker k
jump_steps = {k: 1 for k in (NEAR, GOAL)}    # door + k x width: one multiply, one add, one jump

# ---- memory street: plots 1000.. ; a number takes 4 plots
plots = list(range(base - 4, base + 24))

# ---- traps
last_index = len(nums) - 1                   # 5 boxes -> indexes 0..4
past_end = len(nums)                         # nums[5] does not exist
front_insert_moves = {100: 100, N: N}        # insert at index 0 shifts everything

# ---- self-test: where does index 4 live?
q = 4
selftest = {"i": q, "addr": addr(q), "value": nums[q]}
assert selftest["addr"] == 1016

out = dict(nums=nums, i=i, base=base, size=size, addrs=[addr(k) for k in range(len(nums))], address=addr(i), value=nums[i],
           predict=dict(prompt=pred["prompt"], options=pred["options"], answer=pred["answer"]),
           insert=dict(before=ip["nums"], at=ip["index"], value=ip["value"], cap=cap, moves=moves, after=ins),
           delete=dict(before=dp["nums"], at=dp["index"], moves=dmoves, after=dele),
           search=dict(target=target, checks=checks, at=checks - 1),
           corridor=dict(n=N, goal=GOAL, near=NEAR, count=count_steps, jump=jump_steps),
           plots=plots, lastIndex=last_index, pastEnd=past_end, frontInsert=front_insert_moves, selftest=selftest)
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(HERE.parent / "scenes" / "data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print(json.dumps(out)[:900])
