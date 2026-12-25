# Research: bfs-dfs/dfs-graph (algorithm short)

All numbers come from `data/trace.json` (preset: 6 nodes, edges 0-1, 0-2, 1-3, 2-3, 3-4, 3-5, start 0; result visit order `[0, 1, 3, 2, 4, 5]`).
Checked by `node films/_kit/check-storyboard.mjs films/bfs-dfs/dfs-graph`. "6 nodes" is declared in `numbers_ok` from `trace:preset.value.n`.
Rule names are the trace's `anchors` (init, visit, skip, descend, backtrack). Time O(V + E) is from the lesson's `template.time` and
`definition`; "each node and edge is touched about once" is hedged with "about".

## Claims the site does not already make
None. No outside claims.

## Dropped
Nothing needed dropping.

## Method note
No web research was required for this short.

## Cost card

`cost` = time O(V + E), space O(V). Source: narration; bfs-dfs template.time/space (general graph).
