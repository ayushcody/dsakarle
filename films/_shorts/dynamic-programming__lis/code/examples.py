"""Numbers the LIS short needs that the trace doesn't hold, run for real (data/trace.json's preset, and a bigger input).
    python3 code/examples.py  ->  code/examples.json
  looks     how many times a stone looks back at an earlier one: the Stage's double loop, counted. For the preset it is
            asserted equal to the trace's 'check' frames; for 100 numbers it shows the growth (n(n-1)/2).
  lis / seq the longest climb, by the same dp, asserted equal to the trace's result and its walk-back sequence
"""
import json
from pathlib import Path
F = Path(__file__).resolve().parent.parent
tr = json.loads((F / "data/trace.json").read_text())
a = tr["preset"]["value"]["a"]
def run(a):
    dp, looks = [1] * len(a), 0
    for i in range(len(a)):
        for j in range(i):
            looks += 1
            if a[j] < a[i]: dp[i] = max(dp[i], dp[j] + 1)
    return dp, looks
dp, looks = run(a)
assert looks == sum(1 for f in tr["frames"] if f["at"] == "check")
assert max(dp) == tr["result"]
# walk back from the best dp to read one longest climb
i = dp.index(max(dp)); seq = [a[i]]
while dp[i] > 1:
    i = next(j for j in range(i - 1, -1, -1) if a[j] < a[i] and dp[j] == dp[i] - 1); seq.insert(0, a[i])
assert seq == tr["frames"][-1]["vars"]["seq"]
_, looks100 = run(list(range(100)))
assert looks100 == 100 * 99 // 2
out = {"a": a, "dp": dp, "lis": max(dp), "seq": seq, "looks": {"n": len(a), "count": looks}, "looks100": {"n": 100, "count": looks100}}
(F / "code/examples.json").write_text(json.dumps(out, indent=1) + "\n")
print("dp", dp, "lis", max(dp), "seq", seq, "looks", looks, "100 ->", looks100)
