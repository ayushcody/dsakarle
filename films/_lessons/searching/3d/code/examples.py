# Every number on screen in the Searching film that is not in data/<track>/trace.json comes from this file's output
# (examples.json -> scenes/data.js). Run: python3 code/examples.py  (it asserts its own results).
import json, math, os, json as _j

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "..", "data")
TOPIC = _j.load(open(os.path.join(HERE, "..", "..", "..", "..", "..", "content", "topics", "searching.json")))

def linear(xs, target):
    """Linear search: returns (index or -1, looks)."""
    for i, x in enumerate(xs):
        if x == target:
            return i, i + 1
    return -1, len(xs)

def binary_worst(n):
    """Most looks binary search needs on n sorted items (a miss): floor(log2 n) + 1."""
    looks, left = 0, n
    while left > 0:
        looks += 1
        left //= 2
    return looks

def halvings(n):
    """Candidates left after each look in the worst case: n, n//2, n//4, ... 1."""
    out = [n]
    while out[-1] > 1:
        out.append(out[-1] // 2)
    return out

# s01 / s03: the hook's 500 contacts (content/topics/searching.json hook.paragraphs)
HOOK_N = 500
assert "500" in TOPIC["hook"]["paragraphs"][1]
SCAN_500 = HOOK_N                       # worst case: read every slip
HALVE_500 = binary_worst(HOOK_N)        # 9
assert HALVE_500 == 9 == math.floor(math.log2(HOOK_N)) + 1
JUMP = 1                                # a catalogue / hash map: about one look (on average)

# s03: the metaphor's catalogue card (mentalModel.metaphor[1])
assert "shelf 4, slot 12" in TOPIC["mentalModel"]["metaphor"][1]
CARD = {"shelf": 4, "slot": 12}

# s02: tool 2 callback, halving a sorted row of 16 cards (the binary-search film's "each peek removes half")
FOLD16 = halvings(16)
assert FOLD16 == [16, 8, 4, 2, 1]
CARDS16 = list(range(1, 17))           # sixteen sorted cards
GUESS = 11                             # the card being looked for
RANGES16 = [(0, 16)]
while RANGES16[-1][1] - RANGES16[-1][0] > 1:
    a, b = RANGES16[-1]; m = (a + b) // 2
    RANGES16.append((a, m) if CARDS16.index(GUESS) < m else (m, b))
assert [b - a for a, b in RANGES16] == FOLD16 and RANGES16[-1] == (10, 11) and CARDS16[10] == GUESS

# s04: the lesson's own picture (shape.scene): [4,5,6,7,0,1,2] is the sorted ring [0,1,2,4,5,6,7] cut before 4
SHAPE = TOPIC["shape"]["scene"]["cells"]
RING = sorted(SHAPE)
CUT = RING.index(SHAPE[0])
assert RING[CUT:] + RING[:CUT] == SHAPE == [4, 5, 6, 7, 0, 1, 2]
PIVOT = next(i for i in range(1, len(SHAPE)) if SHAPE[i] < SHAPE[i - 1])     # index 4: 7 drops to 0
assert (SHAPE[PIVOT - 1], SHAPE[PIVOT]) == (7, 0)
LO, HI = 0, len(SHAPE) - 1
MID = LO + (HI - LO) // 2
assert MID == 3 and SHAPE[LO] <= SHAPE[MID]           # left half 4..7 is in order

# s06: a sorted list of one million names
BIG = 1_000_000
BIG_HALVE = binary_worst(BIG)
assert BIG_HALVE == 20 and halvings(BIG)[:3] == [1_000_000, 500_000, 250_000] and len(halvings(BIG)) == 20
assert binary_worst(2 * BIG) == BIG_HALVE + 1          # double the list: one more look

# s05: the main track (re-checked from the trace)
S = _j.load(open(os.path.join(DATA, "search", "trace.json")))
NUMS, TGT = S["preset"]["value"]["nums"], S["preset"]["value"]["target"]
assert NUMS == [6, 7, 8, 1, 2, 3, 4, 5] and TGT == 2 and S["result"] == 4
ROUNDS = sum(1 for f in S["frames"] if f["at"] == "mid")
assert ROUNDS == 3

def rotated_search(a, t):
    lo, hi, rounds = 0, len(a) - 1, 0
    while lo <= hi:
        mid = lo + (hi - lo) // 2; rounds += 1
        if a[mid] == t: return mid, rounds
        if a[lo] <= a[mid]:
            if a[lo] <= t < a[mid]: hi = mid - 1
            else: lo = mid + 1
        else:
            if a[mid] < t <= a[hi]: lo = mid + 1
            else: hi = mid - 1
    return -1, rounds
assert rotated_search(NUMS, TGT) == (4, 3)

# s07: the other track (minimum), re-checked
M = _j.load(open(os.path.join(DATA, "min", "trace.json")))
MNUMS = M["preset"]["value"]["nums"]
assert MNUMS == SHAPE and M["result"] == 0
def rotated_min(a, yard="hi"):
    lo, hi, rounds = 0, len(a) - 1, 0
    while lo < hi:
        mid = lo + (hi - lo) // 2; rounds += 1
        ref = a[hi] if yard == "hi" else a[lo]
        if a[mid] > ref: lo = mid + 1
        else: hi = mid
    return lo, rounds
assert rotated_min(MNUMS) == (4, 3)
MIN_ROUNDS = 3

# s08 trap 1: plain binary search on the rotated list misses 7 (it sits at index 1)
def plain_binary(a, t):
    lo, hi, steps = 0, len(a) - 1, []
    while lo <= hi:
        mid = lo + (hi - lo) // 2; steps.append(mid)
        if a[mid] == t: return mid, steps
        if a[mid] < t: lo = mid + 1
        else: hi = mid - 1
    return -1, steps
TRAP1_T = 7
TRAP1 = plain_binary(NUMS, TRAP1_T)
assert TRAP1 == (-1, [3, 5, 6, 7]) and NUMS.index(TRAP1_T) == 1
assert rotated_search(NUMS, TRAP1_T)[0] == 1

# s08 trap 2: duplicates (template.notes[1] / conceptQuiz): lo, mid and hi all hold 1
DUP = [1, 0, 1, 1, 1]
dm = (len(DUP) - 1) // 2
assert DUP[0] == DUP[dm] == DUP[-1] == 1 and min(DUP) == 0

# s08 trap 3: the wrong yardstick for the minimum (compare mid with the FIRST cell) on a plain sorted list
TRAP3 = [1, 2, 3, 4, 5]
wrong_i, _ = rotated_min(TRAP3, yard="lo")
right_i, _ = rotated_min(TRAP3, yard="hi")
assert TRAP3[wrong_i] == 4 and TRAP3[right_i] == 1

# s10 self-test: search the lesson's picture for 5; mid holds 7; the left half 4..7 is in order and 5 fits: keep left
ST_T = 5
st_mid = MID
assert SHAPE[st_mid] == 7 and SHAPE[LO] <= SHAPE[st_mid] and SHAPE[LO] <= ST_T < SHAPE[st_mid]
assert rotated_search(SHAPE, ST_T)[0] == 1

out = dict(hookN=HOOK_N, scan500=SCAN_500, halve500=HALVE_500, jump=JUMP, card=CARD, fold16=FOLD16, cards16=CARDS16, guess=GUESS, ranges16=RANGES16,
           shape=SHAPE, ring=RING, cut=CUT, pivot=PIVOT, lo=LO, hi=HI, mid=MID,
           big=BIG, bigHalve=BIG_HALVE, bigSteps=halvings(BIG), nums=NUMS, target=TGT, rounds=ROUNDS,
           mnums=MNUMS, minRounds=MIN_ROUNDS, trap1T=TRAP1_T, trap1Steps=TRAP1[1], trap1Index=1,
           dup=DUP, dupMid=dm, trap3=TRAP3, trap3Wrong=TRAP3[wrong_i], trap3Right=TRAP3[right_i],
           stT=ST_T, stMid=st_mid, stIndex=1)
json.dump(out, open(os.path.join(HERE, "examples.json"), "w"), indent=1)
with open(os.path.join(HERE, "..", "scenes", "data.js"), "w") as f:
    f.write("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print("ok", {k: out[k] for k in ("halve500", "bigHalve", "trap1Steps", "trap3Wrong")})
