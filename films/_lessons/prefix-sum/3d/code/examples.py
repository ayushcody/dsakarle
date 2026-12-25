# Every number on screen in the Prefix Sum film ("The Odometer") comes from this file's output (examples.json),
# or straight from the site's traces in ../data/<track>/trace.json (checked against this code below).
#   python3 code/examples.py   (run from films/_lessons/prefix-sum/3d; it asserts its own results)
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent.parent / "data"
trace = lambda t: json.loads((DATA / t / "trace.json").read_text())

def prefix(nums):
    p = [0]
    for x in nums:
        p.append(p[-1] + x)
    return p

# ---------------------------------------------------------------- the step counter (story props, hook.question)
# Tara's daily steps for 20 days, in thousands of steps (story values; the hook asks for days 3..20).
DAYS = [6, 7, 5, 8, 9, 6, 7, 8, 5, 9, 7, 6, 8, 7, 9, 6, 8, 7, 5, 9]
assert len(DAYS) == 20
P_DAYS = prefix(DAYS)                       # P_DAYS[d] = steps from day 1 through day d (thousands)
Q1 = (3, 20)                                # hook: day 3 to day 20
Q2 = (5, 12)                                # Arjun asks again
adds1 = Q1[1] - Q1[0] + 1                   # one addition per day in the stretch (the site counts 18)
adds2 = Q2[1] - Q2[0] + 1
assert adds1 == 18 and adds2 == 8
ans1 = sum(DAYS[Q1[0] - 1:Q1[1]])
assert ans1 == P_DAYS[20] - P_DAYS[2]       # aha: total through day 20 - total through day 2
overlap = len(set(range(Q1[0], Q1[1] + 1)) & set(range(Q2[0], Q2[1] + 1)))
assert overlap == 8                         # every day of the second question was already added once

# running total for the tools scene (first 6 days): Tara's lantern carries it
RUN6 = P_DAYS[1:7]

# ---------------------------------------------------------------- the village bus (mentalModel.metaphor: odometer)
BUS_START, BUS_TRIP = 48213, 27             # km on the odometer when the trip starts; the trip to the market
BUS_END = BUS_START + BUS_TRIP
assert BUS_END - BUS_START == 27

# ---------------------------------------------------------------- range-sum (main Stage track)
rs = trace("range-sum")
NUMS = rs["preset"]["value"]["nums"]
QUERIES = [(q["l"], q["r"]) for q in rs["preset"]["value"]["queries"]]
PRE = prefix(NUMS)
ANS = [PRE[r + 1] - PRE[l] for l, r in QUERIES]
assert PRE == rs["result"]["prefix"] == [0, 3, 2, 6, 7, 12, 21]
assert ANS == rs["result"]["answers"] == [10, 2, 15]
assert all(ANS[i] == sum(NUMS[l:r + 1]) for i, (l, r) in enumerate(QUERIES))
for i in range(1, 7):                       # build frames 1..6 show prefix[i] filled
    assert rs["frames"][i]["scene"]["parts"][1]["scene"]["cells"][i] == PRE[i]
pq = [p for p in rs["predicts"] if p["frame"] == 6][0]   # the predict pause: which two cells for sum(2..4)?
assert pq["answer"] == "prefix[5] − prefix[2]"

# ---------------------------------------------------------------- slow vs smart (template.notes[0]: n + q vs n * q)
YEAR, QN, QLEN = 365, 1000, 18
slow = QN * QLEN                            # re-add 18 days for each of 1,000 questions
fast_build, fast_q = YEAR, QN               # one addition per day to build, one subtraction per question
assert slow == 18000 and fast_build + fast_q == 1365

# ---------------------------------------------------------------- subarray-sum-k (second Stage track)
sk = trace("subarray-sum-k")
KN, K = sk["preset"]["value"]["nums"], sk["preset"]["value"]["k"]
seen, run, count, stretches, runs = {0: [-1]}, 0, 0, [], []
for i, x in enumerate(KN):
    run += x; runs.append(run)
    for j in seen.get(run - K, []):
        stretches.append([j + 1, i]); count += 1
    seen.setdefault(run, []).append(i)
assert count == sk["result"] == 4
assert runs == [2, -1, 3, 4, 2, 5]
assert all(sum(KN[a:b + 1]) == K for a, b in stretches)

# ---------------------------------------------------------------- traps
WRONG = PRE[4] - PRE[2]                     # reaching for prefix[r] instead of prefix[r + 1] for sum(2..4)
assert WRONG == 5 and NUMS[4] == 5 and ANS[0] - WRONG == NUMS[4]
SHORT = PRE[1:]                             # the version without the leading zero: [3, 2, 6, 7, 12, 21]
assert SHORT == [3, 2, 6, 7, 12, 21] and SHORT[1] == ANS[1]   # sum(0..1) is a special case without the zero
INT32 = 2**31 - 1
BIG_N, BIG_V = 1_000_000, 10_000
assert BIG_N * BIG_V == 10_000_000_000 > INT32
# What a Java int (32-bit two's complement) actually stores for 10,000,000,000. C++ signed overflow is undefined, so only Java is shown.
WRAP32 = ((BIG_N * BIG_V + 2**31) % 2**32) - 2**31
assert WRAP32 == 1_410_065_408

# ---------------------------------------------------------------- self-test (conceptQuiz[1])
TEST_NUMS = [4, 2, 7, 1]
TEST_PRE = prefix(TEST_NUMS)
TEST = TEST_PRE[3] - TEST_PRE[1]
assert TEST_PRE == [0, 4, 6, 13, 14] and TEST == 9 == TEST_NUMS[1] + TEST_NUMS[2]

out = dict(days=DAYS, pDays=P_DAYS, q1=Q1, q2=Q2, adds1=adds1, adds2=adds2, ans1=ans1, run6=RUN6,
           bus=dict(start=BUS_START, end=BUS_END, trip=BUS_TRIP),
           nums=NUMS, queries=QUERIES, pre=PRE, ans=ANS, predict=dict(prompt=pq["prompt"], options=pq["options"], answer=pq["answer"]),
           race=dict(year=YEAR, q=QN, qlen=QLEN, slow=slow, build=fast_build, fast=fast_build + fast_q),
           k=dict(nums=KN, k=K, runs=runs, count=count, stretches=stretches),
           traps=dict(wrong=WRONG, short=SHORT, int32=INT32, bigN=BIG_N, bigV=BIG_V, big=BIG_N * BIG_V, wrap32=WRAP32),
           test=dict(nums=TEST_NUMS, pre=TEST_PRE, l=1, r=2, ans=TEST))
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(HERE.parent / "scenes/data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("days", DAYS, "P", P_DAYS); print("ans1", ans1, "=", P_DAYS[20], "-", P_DAYS[2])
print("pre", PRE, "ans", ANS); print("k stretches", stretches, "runs", runs)
