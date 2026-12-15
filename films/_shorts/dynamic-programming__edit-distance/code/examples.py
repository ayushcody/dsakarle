"""Numbers the edit-distance short needs that the trace doesn't hold, run for real on the Stage's preset (data/trace.json).
    python3 code/examples.py  ->  code/examples.json
  table   the full dp table (asserted equal to the trace's last fill frame)
  path    the cheapest path back from the corner (forward order), and the edits on it: each 'replace' / 'delete' /
          'insert' is asserted equal to the edit the trace's own say names for that cell ("Best is to ...")
  words   the sign after each edit (horse -> ... -> ros)
  pairs   letter pairs = cells filled by the formula (len(a) * len(b)), asserted equal to the trace's 'check' frames
"""
import json, re
from pathlib import Path
F = Path(__file__).resolve().parent.parent
tr = json.loads((F / "data/trace.json").read_text())
a, b = tr["preset"]["value"]["a"], tr["preset"]["value"]["b"]
m, n = len(a), len(b)
dp = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(m + 1): dp[i][0] = i
for j in range(n + 1): dp[0][j] = j
for i in range(1, m + 1):
    for j in range(1, n + 1):
        dp[i][j] = dp[i - 1][j - 1] if a[i - 1] == b[j - 1] else 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
last = [f for f in tr["frames"] if f["at"] in ("match", "edit")][-1]["scene"]["rows"]
assert last == dp, "table differs from the trace"
assert dp[m][n] == tr["result"]
# walk back from the corner: a match steps diagonally for free; otherwise the cheapest of diagonal (replace),
# up (delete a letter of a) and left (insert a letter of b)
said = {}
for f in tr["frames"]:
    if f["at"] == "edit":
        said[(f["vars"]["i"], f["vars"]["j"])] = re.search(r"Best is to (\w+)", f["say"])[1]
i, j, back = m, n, []
while i > 0 or j > 0:
    if i > 0 and j > 0 and a[i - 1] == b[j - 1]:
        back.append({"cell": [i, j], "op": "keep", "ch": a[i - 1]}); i, j = i - 1, j - 1; continue
    opts = []
    if i > 0 and j > 0: opts.append((dp[i - 1][j - 1], "replace"))
    if i > 0: opts.append((dp[i - 1][j], "delete"))
    if j > 0: opts.append((dp[i][j - 1], "insert"))
    v, op = min(opts, key=lambda x: x[0])
    assert dp[i][j] == v + 1
    if (i, j) in said: assert said[(i, j)] == op, f"the trace names {said[(i, j)]} at {(i, j)}, the walk {op}"
    back.append({"cell": [i, j], "op": op, "from": a[i - 1] if i else "", "to": b[j - 1] if op != "delete" else ""})
    i, j = (i - 1, j - 1) if op == "replace" else (i - 1, j) if op == "delete" else (i, j - 1)
path = list(reversed(back))
# apply the edits left to right on the sign
word, pos, words = list(a), 0, [a]
for st in path:
    if st["op"] == "keep": pos += 1; continue
    if st["op"] == "replace": word[pos] = st["to"]; pos += 1
    elif st["op"] == "delete": del word[pos]
    else: word.insert(pos, st["to"]); pos += 1
    st["word"] = "".join(word); words.append("".join(word))
assert words[-1] == b and len(words) - 1 == tr["result"]
pairs = m * n
assert pairs == sum(1 for f in tr["frames"] if f["at"] == "check")
out = {"a": a, "b": b, "table": dp, "path": [[0, 0]] + [p["cell"] for p in path], "steps": path, "words": words, "pairs": pairs, "m": m, "n": n}
(F / "code/examples.json").write_text(json.dumps(out, indent=1) + "\n")
print("edits", tr["result"], " -> ".join(words), [(p["op"], p["cell"]) for p in path])
