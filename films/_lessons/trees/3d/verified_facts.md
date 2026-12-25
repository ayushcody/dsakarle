# Trees film: verified facts

Every number on screen comes from `data/<track>/trace.json` or `code/examples.py` (asserts; run it to regenerate
`code/examples.json` and `scenes/data.js`). Extra claims were checked against primary sources (`sources.md`).

| # | Claim (beat) | Where it comes from | Status |
|---|---|---|---|
| 1 | Print the chart level by level; each person knows only their reports, at most two; start at the head (s01) | lesson hook.question / paragraphs | site |
| 2 | Recursion asks the same question of a smaller piece; the smallest answers and the answers flow back up; 4 dolls count back 1, 2, 3, 4 (s02a) | series plan (recursion film), examples.py `count()` | asserted |
| 3 | A queue: join at the back, served from the front, first in, first out (s02b) | lesson hook.aha | site |
| 4 | Trees are drawn with the root at the top and descendants going downwards (s03a) | Wikipedia, Tree (abstract data type): "by convention, trees are drawn with descendants going downwards" | source |
| 5 | You hold only the root; every node is the root of its own smaller tree (s03c) | mentalModel.metaphor / click | site |
| 6 | Shape tree 3, 9, 20, 15, 7: root 3 has no parent, 20 is the parent of 15 and 7, 15 is a leaf, null children, subtree (s04) | lesson shape.scene + callouts; examples.py asserts the same values as the level preset | asserted |
| 7 | Pre-order on 7, 2, 9, 5, 1, null, 4 writes 7, 2, 5, 1, 9, 4; the stack peaks at 3; predict on trace frame 8 (output 7, 2, 5 → next 1) (s05) | data/dfs/trace.json, re-run in examples.py | asserted |
| 8 | Level order on 3, 9, 20, null, null, 15, 7: sizes 1, 2, 2; rows [3], [9, 20], [15, 7] (s06) | data/level/trace.json, re-run | asserted |
| 9 | Every node entered once and written once: O(n) time; six nodes, six visits (s07a) | template.notes[0]; examples.py `visits` | site + asserted |
| 10 | Call stack O(h); a perfect tree of 1,023 nodes is 10 levels; the same nodes as a chain are 1,023 tall; level order holds a row in its queue (s07b) | template.notes[1]; examples.py (2^10 − 1 = 1,023) | asserted |
| 11 | Maximum depth: leaves return 1, 20 returns 2, the root returns 3 (s08) | data/depth/trace.json, re-run | asserted |
| 12 | Without the null check the walk writes 3 and 9 and then crashes on 9's missing left child (Python: 'NoneType' object has no attribute 'val') (s09a) | examples.py runs it | asserted |
| 13 | In-order of the shape tree is 9, 3, 15, 20, 7; pre-order 3, 9, 20, 15, 7 (s09b) | conceptQuiz[1]; examples.py | asserted |
| 14 | Python stops at about 1,000 nested calls; a chain of 5,000 nodes raises RecursionError; an explicit stack and a loop handles it (s09c) | template.notes[6]; examples.py (`sys.getrecursionlimit()` = 1000 on CPython; RecursionError raised; iterative depth = 5,000); Python docs on the recursion limit | asserted + source |
| 15 | Reach for it / not this lists (s10) | lesson examples, recognise.useWhen / notWhen | site |
| 16 | A chain of five nodes with only left children needs a stack 5 deep (s11) | conceptQuiz[2]; examples.py | asserted |

## Corrections and choices made against the source material
- The old flat storyboard (`../storyboard.json`) named 9 as the example leaf; the lesson's callout "leaf: no children" sits on 15,
  so the film points at 15 for that callout.
- The hook's "CEO / company" becomes the village festival crew (series plan world); the structure (at most two reports,
  level by level, start at the top) is unchanged.
- "About a thousand" is CPython's default recursion limit, not a language rule; the film says "Python stops at about a thousand".
- The org-chart and folders examples in s10 come from the lesson's own recognise list; no extra uses of trees (DOM, compilers)
  are claimed.
