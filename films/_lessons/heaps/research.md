# Research: heaps (lesson film)

Data: `data/lesson.json` and `data/{push,pop,kth-largest}/trace.json`. Main track is `push` (`heaps/push`, values `[5, 3, 8, 6, 2, 4]`, result `[2, 3, 4, 6, 5, 8]`). Other tracks get one sentence each (s03d).
The main run is condensed: frames 0–4 (predict at 4), 5–6, a fast-forward to 13–18, then the answer frame 24. Frames 7–12 and 19–23 are skipped on purpose (checker warns, allowed); the answer frame is shown.
Numbers off the frames are declared in `numbers_ok` with paths into lesson.json (40 from the hook; the array 2, 4, 3, 9, 5, 8, 6 and "cell 1" from the shape scene; 1 from `template.time`; 3 from `conceptQuiz.0.question`).
Verified by `node films/_kit/check-storyboard.mjs films/_lessons/heaps`.

## Already made by the site
| Narration | Source |
|---|---|
| ER with 40 waiting; first come first served is the wrong rule; re-sorting redoes its work; only partly sorted; a short path, about log n | `hook` |
| Company/boss/CEO model; "every parent is no bigger than its children" | `mentalModel.metaphor`, `click` |
| Tree and array, children of cell 1 are cells 3 and 4 | `shape` |
| Recognise: top K, k-th largest, k closest, changing collection; not: sorted once, search for a value (BST), arrival order (queue) | `recognise.useWhen/notWhen` |
| Traps: a heap isn't sorted (pop to get order); K largest wants a min-heap of size K | `template.notes[4]`, `notes[5]` |
| Cost: O(log n) push/pop, O(1) peek, O(n) space, heapify O(n) | `template.time/space`, `notes[2]` |
| Self-test: children of index 3 | `conceptQuiz[0]` |

## Claims the site does not make (checked on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "A heap is the standard way to build a priority queue." | s01c | Verified. | Wikipedia, Heap (data structure): https://en.wikipedia.org/wiki/Heap_(data_structure) · Cornell CS 2112, Priority Queues and Heaps: https://www.cs.cornell.edu/courses/cs2112/2015fa/lectures/lec_heaps/ · Emory CS 171: https://math.oxford.emory.edu/site/cs171/priorityQueuesAndHeaps/ |
| 2 | "Dijkstra's shortest-path algorithm often uses [a priority queue/heap] to pick the nearest place next." | s01c | Verified; hedged with "often" (some implementations use arrays or Fibonacci heaps). | Cornell CS 2112, Dijkstra's single-source shortest path: https://www.cs.cornell.edu/courses/cs2112/2021fa/lectures/ssp/ · MIT 6.006 lecture 13: https://live.ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/d819e7f4568aced8d5b59e03db6c7b67_MIT6_006S20_lec13.pdf · UMD CMSC 420 notes: https://www.cs.umd.edu/~meesh/cmsc420/ProjectBook/part2/p21/node25.html |
| 3 | "Heapsort uses a heap to sort." | s01c | Verified (the binary heap was introduced for heapsort). | Wikipedia, Heap (data structure) (above) · U. Alberta, heap uses: https://webdocs.cs.ualberta.ca/~holte/T26/heap-uses.html |
| 4 | "Double the data, and the tree gets about a level deeper." | s06a | Follows from O(log n) of the site (a complete tree has about log2 n levels); hedged with "about". No separate source. | `template.notes[0]` |

## Dropped
- "Operating-system schedulers use heaps": sources describe scheduling with priority queues in general, not that real kernels use heaps (some, e.g. Linux, are known to use other structures). Not said.
- Any history of who invented the heap: found in a search snippet (J. W. J. Williams, 1964) but not checked at the primary source, so not said.

## Method note
WebFetch was not used; verification used WebSearch result pages and summaries only. A reviewer with open network access should open the URLs once before Gate 1 is signed off.
