# Research: bfs-dfs (lesson film)

Data: `data/lesson.json` and `data/{bfs-grid,dfs-graph,islands}/trace.json`. Main track is `bfs-grid` (preset `S..# / .#.. / ...E`, result `5`).
Checked by `node films/_kit/check-storyboard.mjs films/_lessons/bfs-dfs`. Numbers outside the frames are declared per beat in `numbers_ok`
with a `from` path. The main run skips frames 12-27 (a checker warning, not an error); the narration says "Skip ahead to the end" and the on-screen counter reads "step 11 → 28".

## Already made by the site
| Narration | Source |
|---|---|
| Rumour hook, hours 1-3, steps from the starter | `hook.question`, `hook.paragraphs[0]` |
| Cave hook; "one loop", oldest = queue = BFS, newest = stack = DFS | `hook.paragraphs[1]`, `hook.aha` |
| Pond ripple and ball of string; "never visit a cell twice" | `mentalModel.metaphor`, `mentalModel.click` |
| The picture: S, distances, popped cell, frontier, walls never entered | `shape.scene`, `shape.callouts`, glossary |
| Fewest steps, visit everything, spreading, hidden graph; not weighted roads (Dijkstra, heap) | `recognise.useWhen`, `recognise.notWhen[0]` |
| Trap: stamp on queue, not pop; BFS counts steps; DFS's first path not shortest | `template.notes[0]`, `template.notes[3]`, `recognise.notWhen[0]`, `conceptQuiz[2]`, `conceptQuiz[3]` |
| O(R·C) / O(V + E); distance table is also the visited set; space O(R·C) / O(V) | `template.time`, `template.space`, `template.notes[1]` |
| "Double the grid and the work about doubles" | follows from O(R·C), hedged with "about" |

## Claims the site does not make (verified on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "A paint bucket tool fills the connected area of a picture. That's flood fill, and it's a graph search." | s01c | Verified. Flood fill recolours the region connected to a start cell; it is the idea behind the paint-program bucket fill; it is implemented with a stack (DFS) or queue (BFS). | Wikipedia, "Flood fill": https://en.wikipedia.org/wiki/Flood_fill · Baeldung, "Flood Fill Algorithm": https://www.baeldung.com/cs/flood-fill-algorithm |
| 2 | "Social networks talk about degrees of separation, which is steps between people, the same measure BFS gives you." | s01c | Verified. Princeton's small-world case study frames it as a shortest-path problem solved by BFS; Cornell's networks text shows BFS traverses a shortest path in an unweighted graph. Narration claims the measure, not any particular site's implementation. | Princeton, "A Case Study: Small World Phenomenon": https://introcs.cs.princeton.edu/python/45graph · Cornell, "Networks, Crowds, and Markets" ch. 2: https://www.cs.cornell.edu/~rafael/networks-html/chapter2.html |
| 3 | "Many garbage collectors mark everything reachable from their starting points by walking a graph." | s01c | Verified, hedged with "many". Tracing (mark-sweep) collectors mark all objects reachable from the roots by traversing the object graph (depth-first or breadth-first). | Collberg, Univ. of Arizona CSc 553 notes: https://www2.cs.arizona.edu/~collberg/Teaching/553/2011/Notes/Notes-9.pdf · Rose-Hulman, mark-sweep slides: https://www.rose-hulman.edu/class/se/csse490-dsr/200910/Slides/MarkSweepGCMarking.pdf |

## Dropped (not verified, so not said)
- "Web crawlers use BFS": search results did not confirm it, so it is not in the narration.
- Any statistic about real social networks (for example 6.6 degrees on MSN Messenger): found, but not used, to keep claims modest.
- Recursion depth limits / stack overflow on big grids: supported by sources (Baeldung, GC notes) but cut for length; not said.

## Method note
Verification used WebSearch result summaries only; WebFetch was not used. A reviewer with open network access should open the URLs once before Gate 1 sign-off.
