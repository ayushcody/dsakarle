# Research: bfs-dfs/islands (algorithm short)

All numbers come from `data/trace.json` (preset: 4 by 5 grid `11000 / 11001 / 00100 / 00011`, result `4`). Checked by
`node films/_kit/check-storyboard.mjs films/bfs-dfs/islands`. Fast-forward step numbers (15, 27) are declared in `numbers_ok` from `trace:ruleRuns`.
Rule names are the trace's `anchors`. O(R·C) is the lesson's `template.time`.

## Claims the site does not already make
| # | Claim | Beat | Status |
|---|---|---|---|
| 1 | "A queue would count the same islands, because you only need to reach every cell." | s04a | Follows from the lesson (`recognise.useWhen[1]`: visit everything reachable; `template.notes[3]`: swap the queue for a stack and you get DFS, still O(V + E)). Both orders reach exactly the connected component, so the count is the same. Not a separate outside claim. |

## Dropped
Nothing needed dropping.

## Method note
No web research was required for this short.

## Cost card

`cost` = time O(R·C), space O(R·C). Source: narration; bfs-dfs examples[1] time/space.
