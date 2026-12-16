# Verified facts: BFS & DFS film

Every number on screen comes from the Stage traces (`../data/<track>/trace.json`) or from `code/examples.py`
(run, asserts pass) through `code/examples.json` and `scenes/data.js`.

| Claim on screen / in narration | Value | How checked |
|---|---|---|
| BFS on the bfs-grid trace pops 0,0 0,1 1,0 0,2 2,0 1,2 2,1 1,3 2,2 2,3; E = 5 | 5 | examples.py re-runs BFS, asserts against trace result |
| Predict beat: queue is 2,1 1,3 2,2, next out is 2,1 | trace frame 23 | examples.py |
| DFS visit order on the dfs track graph 0 1 3 2 4 5; BFS order 0 1 2 3 4 5 | | examples.py, both runs |
| Rumour village: hours 0 / 1,2,3 / 4-7 / 8,9; Tara hears in hour 2, Arjun in hour 3 | | BFS over the film's own graph |
| Signature field: gate to far corner is ring 10; DFS walk 21 cells, 5 back-steps, dead end (1,6), last fork (2,4) | | examples.py |
| Simple routes corner to corner: 3x3 = 12, 4x4 = 184, 5x5 = 8,512, 6x6 = 1,262,816; trace grid = 4 | | brute-force enumeration in examples.py; s07.js recounts the trace grid in JS and asserts 4 |
| "more than a million" routes on 6 x 6 | 1,262,816 | same |
| BFS visits 36 cells of an open 6 x 6 | 36 | examples.py |
| Stamping on pop: 61 queue joins on an open 6 x 6; stamping on queue: 36 | 61 / 36 | examples.py; s09.js recomputes 61 and throws if different |
| Roads: BFS takes Village-Fort 10 km; Dijkstra takes Village-Mill-Well-Fort 2+2+2 = 6 km | 10 / 6 | examples.py runs both |
| Python's default recursion limit is about 1,000 | 1000 | `sys.getrecursionlimit()` in a fresh subprocess; Python docs |
| Recursive DFS on a 5,000-cell corridor dies at 999 deep (RecursionError); an explicit stack reaches 5,000 | 999 / 5000 | examples.py, subprocess |
| Islands track map has 4 islands | 4 | islands trace result, re-run |
| Self-test: popped cell 1,2 has d = 3; its new neighbour 2,2 gets 4 | 4 | trace frames 21-22 |
| Complexity O(R·C) on a grid, O(V + E) on a graph | | standard; lesson page |
| Flood Fill, Number of Islands, Rotting Oranges are BFS/DFS problems | | lesson `recognise` examples |

Dropped from the old flat storyboard (not shown, unverified framing): paint-bucket tool, degrees of separation,
garbage collectors.
