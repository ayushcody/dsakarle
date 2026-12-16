# Every number on screen in the Dynamic Arrays film comes from this file's output (examples.json),
# or from the site's own trace (data/push/trace.json, data/pop/trace.json), which this file re-checks.
#   python3 code/examples.py   (run from films/_lessons/vectors/3d; asserts its own results)
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"


def push_all(nums, cap, grow=lambda c: max(1, 2 * c)):
    """Push nums one by one into a vector of capacity cap. Returns per-push log and totals."""
    size, copies, log, moves = 0, 0, [], []
    for v in nums:
        c = 0
        if size == cap:
            new = grow(cap)
            c = size                      # every element in use is copied once
            moves.append(dict(at=size + 1, frm=cap, to=new, copied=size))
            cap = new
        copies += c
        size += 1
        log.append(dict(n=size, value=v, copied=c, copies=copies, cap=cap, cost=1 + c))
    return dict(size=size, cap=cap, copies=copies, log=log, moves=moves)


# 1. The Stage's main preset (track "push"): nums [7, 3, 5, 8, 9, 2], capacity 4 -> 4 copies, capacity 8
tr = json.loads((DATA / "push" / "trace.json").read_text())
pre = tr["preset"]["value"]
run = push_all(pre["nums"], pre["capacity"])
assert run["copies"] == tr["result"]["copies"] == 4 and run["cap"] == tr["result"]["capacity"] == 8
frames = [dict(at=f["at"], cells=(f["scene"].get("cells") if f["scene"]["kind"] == "array" else None), **f["vars"]) for f in tr["frames"]]
predict = [p for p in tr["predicts"] if p["frame"] == 9][0]
assert frames[19]["copies"] == 4 and frames[16]["cells"][:5] == [7, 3, 5, 8, 9]

# 2. The story (signature): a family flat of 4 rooms, 16 people move in one by one, doubling when full.
#    Moves at the 5th (4 -> 8, carry 4) and 9th (8 -> 16, carry 8): 12 boxes carried, under 2 x 16 = 32.
FAM = 16
dbl = push_all(range(FAM), 4)
assert [m["to"] for m in dbl["moves"]] == [8, 16] and dbl["copies"] == 12 < 2 * FAM
for e in dbl["log"]:
    assert e["copies"] < 2 * e["n"]

# 3. The slow way: grow by one room each time (copy into a block exactly one bigger).
add1 = push_all(range(FAM), 4, grow=lambda c: c + 1)
assert add1["copies"] == sum(range(4, FAM)) == 114
# for n pushes from capacity 1 the +1 rule copies 0 + 1 + ... + (n - 1) = n(n - 1)/2 (about n squared over 2)
N_BIG = 1000
plus1_big = N_BIG * (N_BIG - 1) // 2
dbl_big = push_all(range(N_BIG), 1)["copies"]
assert plus1_big == 499500 and dbl_big == 1 + 2 + 4 + 8 + 16 + 32 + 64 + 128 + 256 + 512 == 1023 and dbl_big < 2 * N_BIG

# 4. The self-test (the plan's): 9 pushes from capacity 1, doubling -> 1 + 2 + 4 + 8 = 15 copies (< 18)
st = push_all(range(9), 1)
assert [m["copied"] for m in st["moves"]] == [1, 2, 4, 8] and st["copies"] == 15 and st["cap"] == 16
# the site's concept quiz: 8 pushes from capacity 1 -> 7 copies
assert push_all(range(8), 1)["copies"] == 7

# 5. "Most pushes are one write": of the 16 story pushes, how many copied nothing?
cheap = sum(1 for e in dbl["log"] if e["copied"] == 0)
assert cheap == 14

# 6. The pop track (one shot): 9 numbers in 16 slots, pop 6; at size 4 = 16 / 4 it shrinks to 8, copying 4.
pt = json.loads((DATA / "pop" / "trace.json").read_text())
assert pt["result"] == {"items": [7, 3, 9], "capacity": 8, "copies": 4, "popped": [5, 6, 2, 8, 1, 4]}
pop = dict(nums=pt["preset"]["value"]["nums"], start_cap=16, shrink_at=4, new_cap=8, copies=4, left=[7, 3, 9])

# 7. The lesson page's picture (topic "shape"): data = 7 3 9 4 _ _ _ _, size 4, capacity 8
SHAPE = dict(cells=[7, 3, 9, 4, None, None, None, None], size=4, capacity=8)

out = dict(
    preset=dict(nums=pre["nums"], capacity=pre["capacity"]), run=run, frames=frames,
    predict=dict(frame=predict["frame"], prompt=predict["prompt"], answer=predict["answer"]),
    family=FAM, dbl=dbl, add1=add1, big=dict(n=N_BIG, plus1=plus1_big, dbl=dbl_big),
    selftest=dict(pushes=9, start=1, moves=[m["copied"] for m in st["moves"]], copies=st["copies"], cap=st["cap"], bound=18),
    cheap=cheap, pop=pop, shape=SHAPE,
)
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(HERE.parent / "scenes" / "data.js").write_text(
    "// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("preset copies", run["copies"], "cap", run["cap"])
print("story x2:", [(e["n"], e["copied"], e["copies"], e["cap"]) for e in dbl["log"]])
print("story +1 copies", add1["copies"], "| x2 copies", dbl["copies"], "| bound", 2 * FAM)
print("1000 pushes: +1", plus1_big, "x2", dbl_big)
print("self-test", st["copies"], [m["copied"] for m in st["moves"]], "cap", st["cap"])
print("cheap pushes", cheap, "of", FAM)
