"""Numbers the trace doesn't hold, computed for real -> examples.json.
    python3 code/examples.py
The Stage's own first-solution backtracking (content/code/recursion/n-queens.py) with a counter on every square tried,
for n = 4 (must match the trace's 'try' frames) and n = 8, against n^n one-queen-per-row boards (all of them, unchecked)."""
import json
from pathlib import Path
F = Path(__file__).resolve().parent.parent

def first_solution(n):
    cols, tried = [], 0
    def place(row):
        nonlocal tried
        if row == n:
            return True
        for c in range(n):
            tried += 1
            if any(cols[r] == c or abs(cols[r] - c) == row - r for r in range(row)):
                continue
            cols.append(c)
            if place(row + 1):
                return True
            cols.pop()
        return False
    place(0)
    return cols, tried

tr = json.loads((F / "data/trace.json").read_text())
out = {}
for n in (4, 8):
    cols, tried = first_solution(n)
    out[str(n)] = {"n": n, "cols": cols, "tried": tried, "boards": n ** n}
assert out["4"]["cols"] == tr["result"], "solution differs from the trace"
assert out["4"]["tried"] == sum(f["at"] == "try" for f in tr["frames"]), "tries differ from the trace"
(F / "code/examples.json").write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps(out))
