# Verified facts: Two Pointers ("The Gift Card")

Every number on screen comes from `../data/<track>/trace.json` (the site's own tracers) or `code/examples.py` (asserts
against the traces and `content/topics/two-pointers.json`) → `code/examples.json` → `scenes/data.js`.

| Claim in the film | Beat | Source / check |
|---|---|---|
| $18 gift card; prices 1, 2, 4, 6, 8, 10, 15, sorted | s01a | `hook.question`; converging preset (asserted) |
| 7 gifts → 21 pairs; 100 → 4,950 pairs | s01c, s06a/c | n(n−1)/2, asserted in examples.py; `hook.paragraphs[0]` |
| index 0 … 6; "remember the lockers" | s02a | 7 cells; Arrays film (locker corridor, numbered from 0 at the door) |
| 1 + 15 = 16, two short; the 1 is out with all 6 of its pairs | s03b/d | trace frame 1; examples.py `collapse[0]` (6 cells) |
| Click sentence (too small → bigger left; too big → smaller right) | s03e | `mentalModel.click` |
| nums, left on the smallest, right on the largest; "move the one that helps"; converging pointers | s04 | `shape.scene`, `shape.callouts`, `mentalModel.glossary` |
| 16 → left, 17 → left, 19 → right, 14 → left, 16 → left, 18 found; 6 looks | s05 | trace compare frames (asserted equal to examples.py walk) |
| Predict "Sum is 19, target is 18. Which pointer moves?" → Move right | s05b/c | trace frame 5 `predict` |
| Indexes 4, 5 → answer [5, 6], counting from 1 like LeetCode | s05e | trace `result` [5, 6]; `template.notes[4]`; LeetCode 167 is 1-indexed (sources.md) |
| Slow way reaches 8 + 10 on check 19 of 21 | s06a | examples.py `bruteChecks` (pairs in order (0,1), (0,2), …) |
| Each look removes a whole row or column: 6, 5, 4, 3, 2 cells, then only 8 + 10 | s06b | examples.py `collapse` (asserted) |
| 100 prices: 4,950 vs at most 99; O(n²) vs O(n) | s06c | n − 1 = 99; `template.notes[1]`, `hook.aha` |
| Same direction: [0,0,1,1,1,2,2,3,3,4] → 5 unique, in place | s07a | same-direction trace `result` 5; LeetCode 26 example 2 (sources.md) |
| Container: shorter wall steps in; best 49 | s07b | container trace `result` 49, brute-force max asserted; LeetCode 11 example (sources.md) |
| TRW's two lanterns made this same walk | s07b | Trapping Rain Water film s07d ("whoever stands on the lower tower takes the next step"); TRW is in this lesson's practice list |
| Trap 1: moving both: 16, 12, 12, meet on 6; 8 + 10 never checked | s08b | examples.py `both` (asserted) |
| Trap 2: shuffled [10,1,4,8,2,6,15]: 25 → right, 16 → left drops 10; pair missed | s08c | examples.py `unsorted` (asserted miss); `conceptQuiz[3]`, `recognise.notWhen[0]` |
| Trap 3: target 30 with left ≤ right pairs 15 with itself | s08d | examples.py `same` (asserted [6, 6]; with left < right → none) |
| Reach for it / not this | s09 | `examples[].title`, `recognise.useWhen`, `recognise.notWhen` |
| Self-test: [1, 3, 5, 8], target 10, 1 + 8 = 9 → left moves to 3 | s10b/c | `conceptQuiz[1]` (asserted) |

## Corrected / adjusted from the sources
- The series plan's "Signature: the pair grid, 21 cells, collapses row by row" is not quite what the walk does: one look
  removes a row (the left number) OR a column (the right number), never two rows in a row by rule. The film shows the
  true order from the trace: row, row, column, row, row (6 + 5 + 4 + 3 + 2 cells), leaving 8 + 10.
- `research.md` flagged that its web checks were search snippets only. The LeetCode facts (167 is 1-indexed, sorted
  non-decreasing, constant extra space; 11's example is 49; 26's example returns 5) were re-checked against a full problem
  statement mirror (LeetCode itself returns 403 to automated fetches). See sources.md.
- USACO Guide's own sample sorts first (O(n log n) end to end); the film only claims O(n) for the walk on an already
  sorted list, and says "sort first" in trap 2, so nothing overclaims.
- The merge-algorithm claim from the old draft was dropped (not needed).
