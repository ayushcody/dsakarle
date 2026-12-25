# Verified facts: dynamic programming film

Every number on screen is computed by `code/examples.py` (it asserts against `traces/stairs` and `data/lesson.json`)
and reaches the scenes only through `code/examples.json` → `scenes/data.js`.

| Claim | Value | How checked |
|---|---|---|
| Ways to climb 10 stairs (1 or 2 per move) | 89 | dp loop; equals the Stage trace's final cell; brute-force enumeration of routes |
| dp row 0..10 | 1 1 2 3 5 8 13 21 34 55 89 | dp loop = trace frames |
| Routes ending with a 1-step / 2-step | 55 / 34 | enumeration grouped by last move |
| Growth per extra stair | about 1.6 (ratio 89/55 = 1.618) | computed, rounded to one decimal |
| Ways for 45 stairs | 1,836,311,903 | dp loop |
| Calls of plain recursion for ways(10) | 177 | counted by instrumented recursion (base n ≤ 1) |
| ways(8) asked / ways(7) asked / ways(2) asked | 2 / 3 / 34 | counted in the same call tree |
| Memoised calls for n = 10 | 19 | instrumented memo recursion |
| Table cells for n = 10 / 40 | 11 / 41 | n + 1 |
| Plain calls for n = 40 | 331,160,281 | counting recurrence calls(n) = 1 + calls(n−1) + calls(n−2), checked against the instrumented count at n = 10 |
| Memo calls for n = 40 | 79 | instrumented memo recursion |
| Unique paths in a 3×4 grid | 10 | dp grid = the Stage's paths trace, cross-checked by recursive walk count |
| Coins {1,3,4}, make 6 | greedy 3 coins (4+1+1), DP 2 coins (3+3) | greedy loop and dp |
| 0/1 knapsack in the lesson example | best value 7 | dp |
| LCS(ABCB, BCAB) | 3 (BCB) | dp + backtrack |
| Edit distance(horse, ros) | 3 | dp |
| LIS(10 9 2 5 3 7) | 3 (2, 3, 7) | O(n²) dp |
| dp[0] = 0 trap | row shifts to 0 1 1 2 … 55, top reads 55 not 89 | same loop with the wrong base |
| Wrong fill order (top down, reading empty cells) | top cell reads 0 | simulated: row becomes 1 1 2 1 0 … 0 |
| Self-test: 11 stairs | 144 = 89 + 55 | dp loop |

## Corrections against the plan and older drafts
- The plan's "doll tree" opener became nesting dolls (prerequisite) plus the ways(10) call tree in the sky.
- The self-test uses 11 stairs (144), not the quiz's n = 40, so a learner can do it in their head from the visible row.
- "about 1.6" is spoken as "one point six"; the precise ratio is 1.618.
- The older storyboard's claims about diff tools and DNA alignment were dropped: they were not verified from a primary source
  and are not needed.
