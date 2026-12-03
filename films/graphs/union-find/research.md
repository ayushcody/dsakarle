# Research: graphs/union-find (algorithm short)

All numbers come from `data/trace.json` (preset "Friends join up": 6 nodes, pairs 0-1, 2-3, 0-2, 3-4, 1-4, 5-4; result 1 group {0..5}),
checked by `node films/_kit/check-storyboard.mjs films/graphs/union-find`. Rule names are the trace's `anchors`
(punctuation in `init` is spoken as a comma).

## Claims the site does not already make
| # | Claim in the narration | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "With size and compression, a find is almost constant time, big O of alpha of n, the inverse Ackermann function." Union by size plus path compression gives amortized O(alpha(n)) per operation, and alpha is at most about 4 for any practical n. Hedged as "almost constant". | s04a | Verified (search summaries). | Princeton COS 423 Union-Find: https://www.cs.princeton.edu/courses/archive/spring13/cos423/lectures/UnionFind.pdf · CMU 15-451 lecture 8 notes: https://www.cs.cmu.edu/~15451-s25/notes/lecture08.pdf · Waterloo CS466 notes: https://www.student.cs.uwaterloo.ca/~cs466/Old_courses/F11/cs466notes_UnionFind.pdf · UW CSE 332 slides: https://courses.cs.washington.edu/courses/cse332/14wi/slides/lecture25/17-disjoint-union-find2-steve.pdf |

## Dropped / not used
- Real-world uses (network connectivity, Kruskal): not claimed here (Kruskal has its own short).
- The inverse-Ackermann proof: not needed.

## Method note
WebFetch was not used; WebSearch summaries only. A reviewer with open network access should open the URLs once before Gate 1 sign-off.

## Cost card

`cost` = time O(α(n)) per find, space omitted (not stated by the site; not verified). Source: narration; research.md verified (Princeton/CMU); space not stated.
