# Narration scan: code and symbols a TTS voice will misread

Generated 2026-12-03 by scanning `beats[].narration` in every storyboard under films/ (98 storyboards).
Only `narration` is scanned (that is what the voice reads); `on_screen` and `cues` are not.

Flagged: dotted identifiers (curr.next), index brackets (nums[i]), other brackets, parentheses (incl. O(n)), camelCase, snake_case,
operators (= == < > + * / % += -> &&), math symbols (× ÷ ≤ ≥ − ∞ →), attached signs (-1), backticks/#/@.
Rewrite each into words ("curr dot next" or "the next node", "nums of i", "big O of n", "i minus one", "negative one", "at most").
Note: when a flagged snippet is also a cue phrase (`fN` or `r_<anchor>`), change the cue to the same new words;
the checker matches `r_` cues against a spoken reading of the anchor (see the header of films/_kit/check-storyboard.mjs).

**Summary:** 14 films, 26 beats, 79 flagged snippets.

By kind: coordinate (r,c) 45 · operator 13 · big-O 11 · parenthetical words (low priority) 4 · dotted identifier 4 · signed number 1 · parentheses 1

## films/_lessons/bfs-dfs

| Beat | Kind | Token | Context |
|---|---|---|---|
| s03a | coordinate (r,c) | `(0,1)` | …amp its right neighbour, (0,1) with 1, and its down nei… |
| s03a | coordinate (r,c) | `(1,0)` | … and its down neighbour, (1,0) with 1. The queue now ho… |
| s03b | coordinate (r,c) | `(0,1)` | First in, first out, so (0,1) leaves first. Skip walls… |
| s03b | coordinate (r,c) | `(0,2)` | …nce. Its right neighbour (0,2) gets 2, down is a wall, … |
| s03b | coordinate (r,c) | `(1,0)` | … and left was seen. Then (1,0): above was seen, right i… |
| s03b | coordinate (r,c) | `(2,0)` | …en, right is a wall, and (2,0) gets 2. Every distance 1… |
| s03c | coordinate (r,c) | `(1,3)` | … reached distance 4. Pop (1,3). Up is a wall, but down … |
| s03c | coordinate (r,c) | `(2,3)` | …a wall, but down is E at (2,3), and it gets 5. Left was… |
| s03c | coordinate (r,c) | `(2,2)` | …ts 5. Left was seen. Pop (2,2): above is seen, right is… |
| s03c | coordinate (r,c) | `(2,3)` | …d left is seen. Pop E at (2,3). Its distance, 5, is the… |

## films/_lessons/binary-search

| Beat | Kind | Token | Context |
|---|---|---|---|
| s05a | operator | `+` | … 32-bit int in Java and C++ when both are large. Wr… |
| s05a | operator | `+` | …32-bit int in Java and C++ when both are large. Wri… |

## films/_lessons/graphs

| Beat | Kind | Token | Context |
|---|---|---|---|
| s03a | parenthetical words (low priority) | `(indegree)` | …ming edges of every node (indegree). Node 4 has 2. Queue eve… |

## films/_lessons/hash-maps

| Beat | Kind | Token | Context |
|---|---|---|---|
| s05a | big-O | `O(1)` | …h for traps. A lookup is O(1) only on average. If many… |
| s05a | big-O | `O(n)` | …s a long chain and costs O(n). A good hash function an… |
| s06a | big-O | `O(1)` | …n walks one short chain: O(1) on average. A loop of n … |
| s06a | big-O | `O(n)` | …. A loop of n of them is O(n) in total. The map itself… |
| s06a | big-O | `O(n)` | …al. The map itself costs O(n) space, so you trade memo… |
| s07a | big-O | `O(1)` | … On average each step is O(1). Self-test: why do real … |

## films/bfs-dfs/bfs-grid

| Beat | Kind | Token | Context |
|---|---|---|---|
| s01a | operator | `+` | … neighbour with distance + 1 and queue it. Return t… |
| s01a | signed number | `-1` | …nce when E is popped, or -1. |
| s02a | coordinate (r,c) | `(0,1)` | …t is open and new: stamp (0,1) with 1 and queue it. Dow… |
| s02a | coordinate (r,c) | `(1,0)` | …it. Down is open too, so (1,0) gets 1. The queue now ho… |
| s03a | coordinate (r,c) | `(0,1)` | First in, first out: (0,1) leaves first. Its right … |
| s03a | coordinate (r,c) | `(0,2)` | …st. Its right neighbour, (0,2), gets 2. Down is a wall,… |
| s03a | coordinate (r,c) | `(1,0)` | …o skip both. Next out is (1,0). Above was seen and righ… |
| s03a | coordinate (r,c) | `(2,0)` | …ght is a wall, but down, (2,0), is new and gets 2. |
| s03b | coordinate (r,c) | `(0,2)` | Now it speeds up. Pop (0,2): a wall on the right, (1… |
| s03b | coordinate (r,c) | `(1,2)` | …2): a wall on the right, (1,2) gets 3, and left is seen… |
| s03b | coordinate (r,c) | `(2,0)` | …3, and left is seen. Pop (2,0): up is seen, (2,1) gets … |
| s03b | coordinate (r,c) | `(2,1)` | …. Pop (2,0): up is seen, (2,1) gets 3. Pop (1,2): up wa… |
| s03b | coordinate (r,c) | `(1,2)` | … seen, (2,1) gets 3. Pop (1,2): up was seen, (1,3) gets… |
| s03b | coordinate (r,c) | `(1,3)` | … Pop (1,2): up was seen, (1,3) gets 4, (2,2) gets 4, an… |
| s03b | coordinate (r,c) | `(2,2)` | … was seen, (1,3) gets 4, (2,2) gets 4, and left is a wa… |
| s03b | coordinate (r,c) | `(2,1)` | … and left is a wall. Pop (2,1): above is a wall, right … |
| s04a | coordinate (r,c) | `(1,3)` | Pop (1,3). Above is a wall, but do… |
| s04a | coordinate (r,c) | `(2,3)` | …a wall, but down is E at (2,3), and it gets 5. Left was… |
| s04a | coordinate (r,c) | `(2,2)` | … Left was seen. Next pop (2,2): above is seen, right is… |
| s04b | coordinate (r,c) | `(2,3)` | Pop E at (2,3). Its distance, 5, is the… |

## films/bfs-dfs/islands

| Beat | Kind | Token | Context |
|---|---|---|---|
| s02a | coordinate (r,c) | `(0,0)` | The scan stops at (0,0): land with no label. Unl… |
| s02a | coordinate (r,c) | `(0,0)` | …t. Count 1, label A. Pop (0,0), then label and push eve… |
| s02a | coordinate (r,c) | `(0,1)` | …labelled land neighbour: (0,1) and (1,0). The stack hol… |
| s02a | coordinate (r,c) | `(1,0)` | …and neighbour: (0,1) and (1,0). The stack holds 2 cells… |
| s02b | coordinate (r,c) | `(1,0)` | …back the newest cell, so (1,0) pops first. It labels (1… |
| s02b | coordinate (r,c) | `(1,1)` | …0) pops first. It labels (1,1) and pushes it. Then (1,1… |
| s02b | coordinate (r,c) | `(1,1)` | …1,1) and pushes it. Then (1,1) pops with nothing new to… |
| s02b | coordinate (r,c) | `(0,1)` | … nothing new to add, and (0,1) pops last. The stack is … |
| s03a | coordinate (r,c) | `(0,1)` | …ies on. It meets land at (0,1), but that already carrie… |
| s03a | coordinate (r,c) | `(1,0)` | …l A, so skip it. Next is (1,0): skip that too. Then (1,… |
| s03a | coordinate (r,c) | `(1,1)` | …,0): skip that too. Then (1,1): skip again. Land that a… |
| s03b | coordinate (r,c) | `(1,4)` | …. The scan finds land at (1,4): count 2, label B. Pop i… |
| s03b | coordinate (r,c) | `(2,2)` | …othing new. Then land at (2,2): count 3, label C, and p… |
| s03b | coordinate (r,c) | `(3,3)` | …and pop it. Then land at (3,3): count 4, label D, then … |
| s03b | coordinate (r,c) | `(3,4)` | … then pop it again. Push (3,4), pop (3,4). The scan rea… |
| s03b | coordinate (r,c) | `(3,4)` | …t again. Push (3,4), pop (3,4). The scan reaches (3,4) … |
| s03b | coordinate (r,c) | `(3,4)` | … (3,4). The scan reaches (3,4) again, but D is already … |

## films/bst/delete

| Beat | Kind | Token | Context |
|---|---|---|---|
| s01a | operator | `=` | …tart at the root: parent = null, curr = root. Stop … |
| s01a | operator | `=` | …oot: parent = null, curr = root. Stop when curr hol… |
| s01a | parenthetical words (low priority) | `(or is null)` | … when curr holds the key (or is null). Step toward the key: pa… |
| s01a | operator | `=` | …p toward the key: parent = curr, curr goes left or … |
| s01a | parenthetical words (low priority) | `(or null)` | …ink at curr’s only child (or null). Return the root. |

## films/bst/insert

| Beat | Kind | Token | Context |
|---|---|---|---|
| s01a | operator | `=` | … Make the new node; curr = root, parent trails behi… |
| s01a | dotted identifier | `curr.val` | …mpare the new value with curr.val. Smaller: parent = curr,… |
| s01a | operator | `=` | …urr.val. Smaller: parent = curr, curr = curr.left. … |
| s01a | operator | `=` | …ler: parent = curr, curr = curr.left. Bigger: paren… |
| s01a | dotted identifier | `curr.left` | …r: parent = curr, curr = curr.left. Bigger: parent = curr, … |
| s01a | operator | `=` | …urr.left. Bigger: parent = curr, curr = curr.right.… |
| s01a | operator | `=` | …ger: parent = curr, curr = curr.right. When curr is… |
| s01a | dotted identifier | `curr.right` | …r: parent = curr, curr = curr.right. When curr is empty: han… |

## films/bst/search

| Beat | Kind | Token | Context |
|---|---|---|---|
| s01a | operator | `=` | … Start at the root: curr = root. Compare the key wi… |
| s01a | dotted identifier | `curr.val` | …ot. Compare the key with curr.val. Smaller: go left, the r… |

## films/graphs/topo-sort

| Beat | Kind | Token | Context |
|---|---|---|---|
| s01a | parenthetical words (low priority) | `(indegree)` | …ming edges of every node (indegree). Node 4 has 2, so it mus… |

## films/hash-maps/put-get

| Beat | Kind | Token | Context |
|---|---|---|---|
| s05a | big-O | `O(1)` | …ne short chain, so it is O(1) on average, though a lon… |
| s05a | big-O | `O(n)` | … a long chain could cost O(n). Your turn. |

## films/hash-maps/two-sum

| Beat | Kind | Token | Context |
|---|---|---|---|
| s04a | big-O | `O(1)` | …okup and one store, both O(1) on average, so n numbers… |
| s04a | big-O | `O(n)` | …erage, so n numbers cost O(n) in total. The map takes … |
| s04a | big-O | `O(n)` | … in total. The map takes O(n) space. That is a trade o… |

## films/sliding-window/min-len-target

| Beat | Kind | Token | Context |
|---|---|---|---|
| s01a | parentheses | `(or 0)` | …turn the shortest length (or 0). |

## films/sorting/bubble-sort

| Beat | Kind | Token | Context |
|---|---|---|---|
| s01a | operator | `=` | …tart a pass with swapped = false. Compare two neigh… |
