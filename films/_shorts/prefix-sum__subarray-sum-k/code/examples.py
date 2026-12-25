"""Numbers the short shows that the trace doesn't hold: WHICH stretches add up to k (the trace only counts them).
Brute force over the trace's own preset (nums, k), run for real:  python3 code/examples.py  ->  code/examples.json"""
import json
from pathlib import Path
F = Path(__file__).resolve().parent.parent
tr = json.loads((F / "data/trace.json").read_text())
nums, k = tr["preset"]["value"]["nums"], tr["preset"]["value"]["k"]
# every stretch [a, b] (both ends included) with sum k, in the order the one pass finds them (by end index b)
stretches = [[a, b] for b in range(len(nums)) for a in range(b + 1) if sum(nums[a:b + 1]) == k]
stretches.sort(key=lambda s: (s[1], -s[0]))
assert len(stretches) == tr["result"], (stretches, tr["result"])
(F / "code/examples.json").write_text(json.dumps({"nums": nums, "k": k, "stretches": stretches}, indent=1) + "\n")
print("stretches", stretches, "= result", tr["result"])
