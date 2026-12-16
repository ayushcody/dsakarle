# Every number on screen in the Strings film comes from this file's output (examples.json -> scenes/data.js).
# Run: python3 code/examples.py   (it checks itself against the site's real tracer frames in ../data/)
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
trace = json.load(open(os.path.join(ROOT, "data/palindrome/trace.json")))
ana = json.load(open(os.path.join(ROOT, "data/anagram/trace.json")))

def pal_steps(s):
    """The site's two-pointer check. Each step: (kind, left, right) BEFORE the move; kind in skipL/skipR/match/mismatch."""
    l, r, log = 0, len(s) - 1, []
    while l < r:
        if not s[l].isalnum(): log.append(("skipL", l, r)); l += 1
        elif not s[r].isalnum(): log.append(("skipR", l, r)); r -= 1
        elif s[l].lower() != s[r].lower(): log.append(("mismatch", l, r)); return False, log, (l, r)
        else: log.append(("match", l, r)); l += 1; r -= 1
    return True, log, (l, r)

S = trace["preset"]["value"]["text"]                 # "Race car!"
ok, log, meet = pal_steps(S)
cells = trace["frames"][0]["scene"]["cells"]
assert cells == [("␣" if c == " " else c) for c in S] and ok == trace["result"] is True
# the trace's pointer positions, frame by frame, must match this run
tp = [tuple(p["index"] for p in f["scene"].get("pointers", [])) for f in trace["frames"]]
assert tp[0] == (0, 8) and tp[1] == (0, 7) and tp[3] == (1, 6) and tp[5] == (2, 5) and tp[7] == (3, 4) and tp[8] == (3, 3)
assert [k for k, *_ in log] == ["skipR", "match", "match", "match", "skipR"] and meet == (3, 3)

TEST = "Race a car"                                  # the tracer's second preset (self-test)
ok2, log2, at2 = pal_steps(TEST)
assert ok2 is False and at2 == (3, 5) and TEST[3] == "e" and TEST[5] == "a"

clean = "".join(c for c in S if c.isalnum())         # "Racecar"
lower = clean.lower(); rev = lower[::-1]
copies = len(clean) + len(lower) + len(rev)          # tiles laid out by filter, lower, reverse
assert (clean, lower, rev, copies) == ("Racecar", "racecar", "racecar", 21)
plus_eq = sum(range(1, len(lower) + 1))              # s += ch, 7 times: rows of 1..7 tiles
assert plus_eq == 28
looks = sum(1 for k, *_ in log)                      # loop steps of the pointer check
codes = {"R": ord("R"), "r": ord("r")}               # 82 and 114: different until lower-cased
assert codes == {"R": 82, "r": 114}

a_s, a_t = ana["preset"]["value"]["s"], ana["preset"]["value"]["t"]
counts = {}
for c in a_s: counts[c] = counts.get(c, 0) + 1
assert counts == {"a": 3, "n": 1, "g": 1, "r": 1, "m": 1} and sorted(a_s) == sorted(a_t) and ana["result"] is True

out = dict(S=S, cells=cells, steps=[dict(kind=k, l=l, r=r) for k, l, r in log], meet=list(meet), result=ok,
           test=TEST, testCells=[("␣" if c == " " else c) for c in TEST], testSteps=[dict(kind=k, l=l, r=r) for k, l, r in log2],
           testResult=ok2, testAt=list(at2), clean=clean, lower=lower, rev=rev, copies=copies, plusEq=plus_eq, letters=len(lower),
           looks=looks, codes=codes, anaS=a_s, anaT=a_t, counts=counts,
           predict=trace["frames"][7]["predict"])
json.dump(out, open(os.path.join(HERE, "examples.json"), "w"), indent=1, ensure_ascii=False)
open(os.path.join(HERE, "..", "scenes", "data.js"), "w").write(
    "// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default " + json.dumps(out, ensure_ascii=False) + ";\n")
print(log, "->", ok, "| test", log2, "->", ok2, "| copies", copies, "| +=", plus_eq, "| counts", counts)
