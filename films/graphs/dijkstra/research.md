# Research: graphs/dijkstra (algorithm short)

All numbers come from `data/trace.json` (preset "A detour beats a short hop": 6 nodes, source 0, result `dist = [0, 3, 1, 8, 9, 14]`),
checked by `node films/_kit/check-storyboard.mjs films/graphs/dijkstra`. Rule names are the trace's `anchors`
(the infinity sign in `init` is spoken as "infinity", and the cue stops before it). "Roads must never be negative" echoes frame 2's `say`
("With no negative roads, no shorter route can show up later") and the lesson's note on weighted graphs.

## Claims the site does not already make
| # | Claim in the narration | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "With a heap, the work is about big O of E log V." Hedged ("about"). With a binary heap Dijkstra is O((V+E) log V), usually written O(E log V) when every node is reachable. The site's tracer picks the smallest distance by scanning, so the film says "with a heap", never claims the Stage uses one. | s04a | Verified (search summaries). | NetworkX docs, Dijkstra's algorithm: https://networkx.org/documentation/latest/reference/algorithms/shortest_paths/dijkstra.html · MIT 6.006 Spring 2020 lec 13: https://live.ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/d819e7f4568aced8d5b59e03db6c7b67_MIT6_006S20_lec13.pdf · Cornell CS2112: https://www.cs.cornell.edu/courses/cs2112/2016fa/lectures/lec_ssp |
| 2 | "Roads must never be negative" (Dijkstra needs non-negative weights). | s04a | Already stated on the site (frame `say`). Same condition appears in the sources above. | as above |

## Dropped / not used
- Fibonacci-heap bound O(E + V log V): true per the sources, but out of scope for a 2-minute short. Dropped.
- Real-world uses (maps, routing): not made in this short. Dropped.

## Method note
WebFetch was not used; verification relied on WebSearch result summaries only (no page bodies opened). A reviewer with open network access should open the URLs once before Gate 1 sign-off.

## Cost card

`cost` = time O(E log V), space omitted (not stated by the site; not verified). Source: narration; research.md verified (NetworkX/MIT); space not stated.
