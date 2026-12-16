# Fast & Slow Pointers film: verified facts

Every number on screen comes from `../data/<track>/trace.json` (the site's tracers) or `code/examples.py`
(which asserts its results against the traces) → `code/examples.json` → `scenes/data.js`.

| Claim (beat) | Value | Source / check |
|---|---|---|
| Cycle preset (s04, s05, s08 trap 3, s09, s10) | 3, 2, 0, −4, tail links back to index 1 (2) | `data/cycle/trace.json` preset |
| Slow per lap (s05) | 3 → 2 → 0 → −4 | trace frames 2, 5, 8; examples.py `cycle.slow` |
| Fast per lap (s05) | 3 → 0 → 2 → −4; link by link 3, 2, 0, −4, 2, 0, −4 | trace frames 2, 5, 8; examples.py `fpath` |
| They meet on −4 after 3 laps; return true (s05) | 3 laps, −4, true | trace frames 9–10, `result: true`; lesson example "meet on -4 after three laps" |
| Gap from fast to slow along the arrows (s05, s08) | 2, 1, 0 | examples.py `gaps` (computed from the list) |
| Predict pause (s05) | slow on 0, fast on 2 → fast lands on −4 | trace `predicts` frame 7 (where-fast-lands, answer n3) |
| Fast gains exactly one node per lap, so it can't jump over slow (s03c, s05e, s08) | — | lesson `hook.aha`, `conceptQuiz[0]` |
| Middle of 1..5 (s07) | slow 1, 2, 3; fast 1, 3, 5; result 3 | `data/middle/trace.json`; examples.py |
| Cycle start (s07) | 4 8 15 16 23 42, tail → 15; meet 23; slow 4 8 15, fast 23 42 15; entry 15 | `data/cycle-start/trace.json` frames 12–16; lesson example |
| Notebook (hash set) vs two pointers (s06) | 10,000 stones → 10,000 lines; 2 pointers; time O(n) both; memory O(n) vs O(1) | examples.py `notebook` (simulated, tail → index 2,500); lesson `template.notes`, `conceptQuiz[4]` |
| Trap 1 (s08) | 1..6: fast 1, 3, 5, then null; `while fast.next and fast` raises; correct order stops with slow on 4 | examples.py `trap1` (actually raises AttributeError); lesson `template.notes`, middle example |
| Trap 2 (s08) | fast starts on head.next: phase 1 meets on 16, phase 2 never lands together (12 steps checked) | examples.py `trap2` |
| Spot it (s09) | Linked List Cycle, Middle of the Linked List, Linked List Cycle II, Happy Number; not: array middle (n // 2), hash set, k-th from end (a gap) | lesson `examples`, `practice`, `recognise` |
| Self-test (s10) | 10, 20, 30, 40 → slow stops on 30 (second middle); fast 10, 30, null | lesson `conceptQuiz[2]`; examples.py `self_test` |

## Corrected from the source
- `content/topics/fast-and-slow-pointers.json` `shape.scene` shows 5 nodes (3, 2, 0, −4, 7; tail → 0) with slow on 2 and
  fast on −4, but the Stage's cycle trace (what the learner steps through) uses 4 nodes (3, 2, 0, −4; tail → 2).
  The film follows the trace everywhere, so the film and the Stage match. The topic file's `shape` was left unchanged
  (content/ is out of scope); worth aligning it with the trace.
- The older flat storyboard (`../storyboard.json`) and `../research.md` used extra history claims (cycle detection in
  PRNG testing, Pollard's rho, merge sort). The cinematic film makes none of them, and names no inventor (the credit
  to Floyd is disputed).

## Non-numeric claims
- "the old story of the tortoise and the hare" (s03a): the fable is the lesson's own metaphor (`mentalModel.metaphor`).
