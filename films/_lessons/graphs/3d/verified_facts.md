# Graphs ("The Course Map"): verified facts

Every number on screen comes from `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (run `python3 code/examples.py`
from this folder; it re-reads the site's traces in `../data/{lists,order,cycle,dijkstra,union-find,kruskal}/trace.json` and
`content/topics/graphs.json`, re-runs them and asserts its own results).

| Claim in the film | Source | Status |
|---|---|---|
| Six courses 0-5; some say "take this one first"; course 4 needs 1 and 2, course 5 needs 3 and 4; what if two each demand the other | topic `hook` (question, paragraphs[0]); order preset edges 1->4, 2->4, 3->5, 4->5 (asserted) | ✅ |
| Hash map callback (one shelf per key -> one list per village); queue callback (join at the back, leave from the front) | curriculum prereqs of graphs = hash-maps, queues; Hash Maps and Queues films | ✅ |
| Cities joined by roads: two-way, one-way, some cost more; no top city, roads loop back, start anywhere | `mentalModel.metaphor` | ✅ |
| "A graph is things plus the links between them ... one list per node of the nodes it links to" | `mentalModel.click` | ✅ |
| s03 valley roads and village 1's list 0, 3, 4 | `examples.py` world (film-only illustration on the six villages) | ✅ |
| Node / vertex; edge = one road; node 3 degree 3; lists 0:[1,2] 1:[0,3] 2:[0,3] 3:[1,2,4] 4:[3]; space V + E | topic `shape` (scene, badges, callouts), glossary, `mentalModel.definition` | ✅ |
| Lists track: every list starts empty; 0-1 stored both ways; 5 edges -> 10 entries; node 3 longest (1, 2, 4) | `data/lists/trace.json` (17 frames), re-built in `examples.py` | ✅ |
| Order track: indegrees 0 1 1 1 2 2; queue/order frame by frame; order 0 1 2 3 4 5 | `data/order/trace.json` (21 frames), Kahn re-run in `examples.py` | ✅ |
| Predict: erasing 1->4 leaves node 4 at one lock; it still waits | `predicts` frame 9 ("No, it still waits"), frame 10 indegree 1 | ✅ |
| Cycle track: 3->4->5->3, only 0 1 2 come out, 3 of 6 taken, 3 4 5 stuck at indegree 1 | `data/cycle/trace.json` (12 frames), re-run | ✅ |
| The impossible pair is the smallest cycle; both indegree 1, queue starts empty | Course Schedule example input [[1,0],[0,1]] -> false; `kahn(2, ...)` in `examples.py` | ✅ |
| Dijkstra 0 3 1 8 9 14; Union-Find one group; Kruskal total 13 (last frames) | `data/{dijkstra,union-find,kruskal}/trace.json`, stage track labels | ✅ |
| 720 orders of six courses, 5 valid; 10 courses 3,628,800 | `examples.py` (itertools.permutations, factorial) | ✅ |
| Kahn takes each node once and erases each edge once: 6 + 7 = 13 steps; time O(V + E), space O(V + E); matrix V x V cells | `template.notes[0,1,4]`, `mentalModel.definition`; step count asserted | ✅ |
| LeetCode pair [a, b] = take b first = arrow b -> a; unflipped order 3 1 2 0, flipped 0 1 2 3 | `template.notes[5]`, Course Schedule II example input; `examples.py` | ✅ |
| Undirected edge stored once: node 3's list is only [4] instead of [1, 2, 4] | `conceptQuiz[0]`, lists trace result; `examples.py` | ✅ |
| A course with no rules goes missing if nodes come from the pairs only: 6 of 7 out (looks like a cycle); a list for every node: 7 of 7 | lists trace anchor `init` ("Give every node an empty list"); `examples.py` | ✅ |
| Reach for it: Course Schedule, Course Schedule II, Find the Town Judge; not: tree (one parent), hash map (lookup by key), islands (bfs-dfs) | topic `examples`, `recognise.notWhen`, `recognise.quiz` | ✅ |
| Self-test: four courses, indegrees 0 1 1 2; orders 0 1 2 3 and 0 2 1 3 | Course Schedule II example (`output`); `examples.py` enumerates both | ✅ |

## Corrected / tightened from the source
- `../research.md` and the old flat `../storyboard.json` claimed build tools use topological sort; dropped (only search
  summaries backed it, and the film doesn't need it). No claim outside the site's own content is made.
- The series plan names the run "lists, then order": the film runs the lists track briefly (s05) and the order track in full as
  the main track (`main_track: order`), with the predict pause on trace frame 9 (the one "No, it still waits" case).
- The plan's "impossible pair" signature: the cycle track's loop is three nodes (3->4->5->3); the film shows that loop glowing
  red and the two-node pair (Course Schedule's own example) beside it as "the smallest cycle".
- "720 orders, only 5 valid" was computed, not taken from the site (an earlier draft guessed 8).
