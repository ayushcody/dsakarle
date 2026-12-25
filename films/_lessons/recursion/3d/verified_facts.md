# Recursion film: verified facts

Every number on screen comes from `data/<track>/trace.json` or `code/examples.py` (asserts; run it to regenerate
`code/examples.json` and `scenes/data.js`). Extra claims were checked against primary sources (`sources.md`).

| # | Claim (beat) | Where it comes from | Status |
|---|---|---|---|
| 1 | A set of 4 dolls; the answers flow back 1, 1+1=2, 1+2=3, 1+3=4 (s03) | examples.py dolls(4) | asserted |
| 2 | The tiniest doll is solid and does not open (s03b) | Wikipedia, Matryoshka doll (smallest doll is turned from one piece of wood) | source |
| 3 | fact(3) = 3 x fact(2); fact(3) waits for fact(2), which waits for fact(1) (s04) | lesson template; examples.py | asserted |
| 4 | fact(4): four notes on the stack (max depth 4); returns 1, 2, 6, 24 (s05, s11) | data/factorial/trace.json, re-run | asserted |
| 5 | Predict pause on trace frame 6: fact(1) was just called, answer "Base case: return 1" (s05b) | trace.predicts | asserted |
| 6 | Subsets of [1, 2, 3]: 8 groups including the empty one, order [1,2,3], [1,2], [1,3], [1], [2,3], [2], [3], [] (s06) | data/subsets/trace.json, re-run | asserted |
| 7 | Plain fib(5): 15 calls; fib(3) twice, fib(2) three times (s07a) | examples.py call-tree count | asserted |
| 8 | Memo fib(5): 9 calls, memo hits for fib(2) and fib(3); value 5 (s07b) | data/memoization/trace.json, re-run | asserted |
| 9 | fib(30): plain 2,692,537 calls ("nearly two point seven million"), memo 59 (s07b) | examples.py (counted) | asserted |
| 10 | Size limit 2: [1, 2, 3] never built, 7 groups (s08) | data/prune/trace.json, re-run | asserted |
| 11 | 4-Queens solution [1, 3, 0, 2], with backtracking (s08) | data/n-queens/trace.json | asserted |
| 12 | Python's default recursion limit is 1000; exceeding it raises RecursionError (s09b, "around a thousand") | Python docs sys.getrecursionlimit / setrecursionlimit; run locally on 3.12 | source + run |
| 13 | Forgetting unchoose: the second answer comes out [1, 2, 3] instead of [1, 2] (s09d) | examples.py dirty variant | asserted |
| 14 | Self-test: fact(4) stack height 4 (s11) | examples.py selfTest | asserted |

## Corrections and choices made against the source material
- The series plan's "how many dolls?" used an open-ended set; the film fixes it at 4 dolls so the doll chain matches fact(4)'s depth.
- The old flat storyboard (`films/_lessons/recursion/storyboard.json`) was not reused.
- Python's limit is said as "around a thousand ... by default" and shown as "≈ 1,000": the real crash point is slightly
  under 1000 calls of user code, because the interpreter's own frames count too.
- The spot-it scene drops "greedy" (from the plan) and keeps only claims the lesson supports: all subsets / permutations /
  Fibonacci -> recursion; only a count with repeats -> dynamic programming; very deep -> a loop.
