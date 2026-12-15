"""Numbers the LCS short needs that the trace doesn't hold, run for real on the Stage's preset (data/trace.json).
    python3 code/examples.py  ->  code/examples.json
  table   the full dp table (asserted equal to the trace's last fill frame)
  demo    a short common subsequence for the opening ("A then B": its positions in both words), checked for real
  pairs   letter pairs = cells filled by the formula (len(a) * len(b)), asserted equal to the trace's 'check' frames
"""
import json
from pathlib import Path
F = Path(__file__).resolve().parent.parent
tr = json.loads((F / "data/trace.json").read_text())
a, b = tr["preset"]["value"]["a"], tr["preset"]["value"]["b"]
m, n = len(a), len(b)
dp = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(1, m + 1):
    for j in range(1, n + 1):
        dp[i][j] = dp[i - 1][j - 1] + 1 if a[i - 1] == b[j - 1] else max(dp[i - 1][j], dp[i][j - 1])
last = [f for f in tr["frames"] if f["at"] in ("match", "mismatch")][-1]["scene"]["rows"]
assert last == dp, "table differs from the trace"
assert dp[m][n] == tr["result"]
def positions(word, sub):
    out, k = [], 0
    for ch in sub:
        k = word.index(ch, k); out.append(k); k += 1
    return out
demo = "AB"
pa, pb = positions(a, demo), positions(b, demo)
pairs = m * n
assert pairs == sum(1 for f in tr["frames"] if f["at"] == "check")
out = {"a": a, "b": b, "table": dp, "demo": {"s": demo, "inA": pa, "inB": pb}, "pairs": pairs, "m": m, "n": n}
(F / "code/examples.json").write_text(json.dumps(out, indent=1) + "\n")
print("lcs", dp[m][n], "demo", demo, pa, pb, "pairs", pairs)
