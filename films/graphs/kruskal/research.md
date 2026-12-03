# Research: graphs/kruskal (algorithm short)

All numbers come from `data/trace.json` (preset "Cheapest edges, skipping cycles": 6 nodes, 8 edges, result total weight 13),
checked by `node films/_kit/check-storyboard.mjs films/graphs/kruskal`. Rule names are the trace's `anchors`
(`find` is spoken "find the set, root, of both ends" for the parentheses; `done` is spoken "n - 1", which a TTS check should confirm).

## Claims the site does not already make
| # | Claim in the narration | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Sorting the edges is the big cost, about big O of E log E. The set checks are almost constant each." Kruskal's total is O(E log E) from the comparison sort; union-find with union by rank/size and path compression adds O(E alpha(V)), which is lower order. | s04a | Verified (search summaries). | Wikipedia, Kruskal's algorithm: https://en.wikipedia.org/wiki/Kruskal%27s_algorithm · CMU 15-451 lec 4 (union-find): https://www.cs.cmu.edu/~15451-s18/lectures/lec04-unionfind-new.pdf · Waterloo CS341 lec 13: https://www.student.cs.uwaterloo.ca/~cs341/lectures/lec13.graphs4.dark.1up.pdf |
| 2 | "Link every town while spending as little as you can" (minimum spanning tree framing). | s01a | Standard definition of the problem; matches the trace's "Minimum weight". | same Wikipedia page |

## Dropped / not used
- Real-world uses (cable or road networks, clustering): not claimed. Dropped.
- Prim's algorithm comparison: out of scope.

## Method note
WebFetch was not used; WebSearch summaries only. Reviewer with open network access should open the URLs once before Gate 1 sign-off.

## Cost card

`cost` = time O(E log E), space omitted (not stated by the site; not verified). Source: narration; research.md verified (Wikipedia/CMU); space not stated.
