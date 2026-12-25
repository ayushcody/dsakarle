# Heaps: verified facts

Every number on screen comes from `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (run `python3 code/examples.py`
from this folder; it asserts its own results and re-reads the site's traces in `../data/{push,pop,kth-largest}/trace.json`).

| Claim in the film | Source | Status |
|---|---|---|
| 40 people waiting; 1 = most urgent (smaller number first); first come, first served is the wrong rule; re-sorting after every arrival redoes almost all of its work | `content/topics/heaps.json` hook (question, paragraphs) | ✅ |
| The forty cards on the benches (values 3-9) and the new card 2 | `examples.py` (seeded, film-only illustration; 2 is more urgent than all forty) | ✅ |
| Binary tree: one parent, at most two children, top = root (callback to Binary Trees); array: numbered boxes from 0, jump to any index (callback to Arrays) | `content/topics/trees.json`, `content/topics/arrays.json`; curriculum prereqs of heaps = trees, arrays | ✅ |
| Pyramid / company: every card no bigger than the two below it; smallest on top; only partly sorted; a fix walks one short path | `mentalModel.metaphor`, `mentalModel.click`, `hook.aha` | ✅ |
| Min-heap 2; 4, 3; 9, 5, 8, 6 and the array 2 4 3 9 5 8 6; children of i at 2i+1, 2i+2; children of index 1 are cells 3 and 4 | topic `shape` (scene + callouts), glossary "complete tree"; asserted in `examples.py` | ✅ |
| Push track: 5 3 8 6 2 4 -> [2, 3, 4, 6, 5, 8]; swaps per push 0 1 0 0 2 1; predict on frame 4 (3 under 5: swap) | `data/push/trace.json` (25 frames, `predicts[0]`), re-run in `examples.py` | ✅ |
| Pop track: heap 2 4 3 6 5 9 7; take 2; last card 7 to the root; children 4 and 3, swap with the smaller 3; one child 9, not smaller: stop | `data/pop/trace.json` frames 0-8, re-run in `examples.py` | ✅ |
| A heap of 40 has 6 levels (floor(log2 40) + 1); a new card climbs at most 5 steps; a million: 20 levels; 80 cards: 7 levels | `examples.py` cost (and a real 40-card heap + push of 1: path 40 19 9 4 1 0, 5 swaps) | ✅ |
| Push and pop O(log n), peek O(1) (read heap[0]) | `template.time`, `template.notes[0]`; Java PriorityQueue docs (O(log n) offer/poll, constant-time peek) | ✅ |
| K-th largest track: 3 2 3 1 2 4 5 5 6, k = 4, min-heap never above 4 (pops when a fifth gets in), ends 4 5 5 6, answer 4 | `data/kth-largest/trace.json` (16 frames); `heapq.nlargest` check in `examples.py` | ✅ |
| A heap is not sorted: [2, 3, 4, 6, 5, 8] has 6 before 5; popping gives 2 3 4 5 6 8 | `template.notes[5]`, glossary "heap property"; `examples.py` | ✅ |
| Python heapq and Java PriorityQueue are min-heaps; C++ priority_queue is a max-heap by default (std::greater for a min-heap) | Python docs heapq ("heap[0] is the smallest item"); Java SE 21 PriorityQueue ("head ... is the least element"); cppreference priority_queue ("the largest (by default) element") | ✅ |
| Max-heap of the same six values: 8; 6, 5; 3, 2, 4 | `examples.py` (negate and push) | ✅ |
| Reach for a heap: Kth Largest Element in an Array, Kth Largest Element in a Stream, Last Stone Weight; not: sorted once (sort), next larger than x (search tree), arrival order (queue) | topic `examples`, `recognise.useWhen` / `notWhen` | ✅ |
| Self-test: children of index 3 are 7 and 8 (2 x 3 + 1, 2 x 3 + 2); the nine-card heap 1 2 3 3 2 4 5 5 6 | `conceptQuiz[0]`; `examples.py` (pushes of the k-th track's numbers) | ✅ |

## Corrected / tightened from the source
- The old flat-format `../storyboard.json` (and `research.md`) quoted Dijkstra and heapsort uses; this film doesn't make those claims.
- The series plan names the main run "push, then pop". The film runs the push track in full as the main track (`main_track: push`,
  as in `research.md`) and gives the first pop of the pop track its own scene (frames 0-8). The second pop is left to the Stage.
- Python 3.14 added max-heap functions to heapq (`heapify_max`, `heappush_max`, ...); the narration says heapq "gives you a
  min-heap" for the default functions, which is still true. The on-screen card says "Python, Java: min on top".
- "Re-sorting looks at every card" is the hook's own claim (a sort has to at least read all n cards); the film shows it as 40 cards touched,
  never as a comparison count, so it doesn't depend on which sort is used.
