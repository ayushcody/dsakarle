# Every number on screen in the Hash Maps film that is not in data/<track>/trace.json comes from this file's output
# (examples.json -> scenes/data.js). Run: python3 code/examples.py  (it asserts its own results).
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
SHELVES = 10_000            # the village library: 10,000 shelves x 100 books = 1,000,000 books (the site's hook)
BOOKS = 1_000_000
assert SHELVES * 100 == BOOKS

def shelf(title, m=SHELVES):
    """The library's 'little arithmetic': multiply by 31 and add each letter's code (the polynomial recipe
    Java documents for String.hashCode), keeping only the remainder after dividing by the number of shelves."""
    h = 0
    for ch in title:
        h = (h * 31 + ord(ch)) % m
    return h

def shelf_steps(title, m=SHELVES):
    h, out = 0, []
    for ch in title:
        h = (h * 31 + ord(ch)) % m
        out.append(h)
    return out

BOOK = "The Monsoon Map"
TARGET = shelf(BOOK)
assert shelf(BOOK) == shelf(BOOK)                       # same title, same shelf, every time
PAIR = ("Lantern Songs", "Festival Poems")              # a real collision under this recipe
assert shelf(PAIR[0]) == shelf(PAIR[1])
OTHER = "Kite Journey"                                  # a different title -> a different shelf
assert shelf(OTHER) != TARGET
# mutable-key trap: the key changes after it was stored, so the recipe sends you to a different shelf
KEY0, KEY1 = "River Tales", "River Tale"
assert shelf(KEY0) != shelf(KEY1)

# lockers callback (arrays film): jump straight to locker 7,342 of 10,000
LOCKER, LOCKERS = 7342, 10_000

# the 5-bucket table, key % 5 (the site's picture); put-get trace keys and the self-test key from the lesson's shape
M = 5
def bucket(k): return k % M
PUTGET = [12, 8, 17, 12, 17, 22]
assert [bucket(k) for k in PUTGET] == [2, 3, 2, 2, 2, 2]
SELF_TEST = 6                                           # content/topics/hash-maps.json shape: key 6 sits in bucket 1
assert bucket(SELF_TEST) == 1

# trap 1: iterating our chained table walks bucket 0..4, so keys come out as 12, 17, 8, not sorted
table = [[] for _ in range(M)]
for k in [12, 8, 17]:
    if k not in table[bucket(k)]: table[bucket(k)].append(k)
ITER = [k for b in table for k in b]
assert ITER == [12, 17, 8] and sorted(ITER) == [8, 12, 17]

# Two Sum (the Stage's two-sum preset) both ways
NUMS, T = [8, 3, 2, 4, 6], 9
def brute(nums, t):
    checks = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            checks += 1
            if nums[i] + nums[j] == t: return [i, j], checks
    return None, checks
def one_pass(nums, t):
    seen, looks = {}, 0
    for i, x in enumerate(nums):
        looks += 1
        if t - x in seen: return [seen[t - x], i], looks
        seen[x] = i
    return None, looks
def store_first(nums, t):           # the trap: store before checking
    seen = {}
    for i, x in enumerate(nums):
        seen[x] = i
        if t - x in seen: return [seen[t - x], i]
    return None
b_ans, b_checks = brute(NUMS, T); m_ans, m_looks = one_pass(NUMS, T)
assert b_ans == m_ans == [1, 4] and b_checks == 7 and m_looks == 5
N_BIG = 1000
PAIRS_BIG, LOOKS_BIG = N_BIG * (N_BIG - 1) // 2, N_BIG   # worst case, no pair found
assert PAIRS_BIG == 499_500
TRAP_NUMS, TRAP_T = [5, 1, 3, 4], 10                        # the lesson's conceptQuiz example
assert store_first(TRAP_NUMS, TRAP_T) == [0, 0] and one_pass(TRAP_NUMS, TRAP_T)[0] is None

# worst case and resizing: six keys that all land in bucket 2 of 5; with 11 buckets they spread to six different buckets
CROWD = [2, 7, 12, 17, 22, 27]
assert all(k % 5 == 2 for k in CROWD)
M2 = 11
SPREAD = [k % M2 for k in CROWD]
assert len(set(SPREAD)) == len(CROWD)

out = dict(crowd=CROWD, m2=M2, spread=SPREAD, shelves=SHELVES, books=BOOKS, book=BOOK, target=TARGET, targetRow=TARGET // 100, targetCol=TARGET % 100,
           steps=shelf_steps(BOOK), pair=list(PAIR), pairShelf=shelf(PAIR[0]), other=OTHER, otherShelf=shelf(OTHER),
           key0=KEY0, key0Shelf=shelf(KEY0), key1=KEY1, key1Shelf=shelf(KEY1),
           locker=LOCKER, lockers=LOCKERS, m=M, selfTest=SELF_TEST, selfTestBucket=bucket(SELF_TEST),
           iter=ITER, sortedIter=sorted(ITER), nums=NUMS, target2=T, answer=m_ans, bruteChecks=b_checks, mapLooks=m_looks,
           nBig=N_BIG, pairsBig=PAIRS_BIG, looksBig=LOOKS_BIG, trapNums=TRAP_NUMS, trapT=TRAP_T, trapWrong=store_first(TRAP_NUMS, TRAP_T))
json.dump(out, open(os.path.join(HERE, "examples.json"), "w"), indent=1)
with open(os.path.join(HERE, "..", "scenes", "data.js"), "w") as f:
    f.write("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print(json.dumps(out, indent=1))
