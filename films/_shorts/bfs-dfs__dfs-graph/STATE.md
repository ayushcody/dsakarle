# bfs-dfs/dfs-graph

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, four snapshot review rounds, draft render + motion_check PASS, board reviewed after the last visual fix. Waiting for Gemini voice.
Stand-in length: 103.0 s (1:43); 208 words; 10 clips. Stage track: `dfs-graph` "DFS on a graph" (six nodes 0-5; trace 26 frames).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/bfs-dfs__dfs-graph-prompt.md`; inbox `inbox-gemini/bfs-dfs__dfs-graph/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Every stone, once (ch. The problem) | s01a, Arjun s01b | 0 | Dusk at the fair: the six stepping stones in the trace's shape, joined by ropes; Arjun with a ball of string ties it to stone 0; "every stone once, never lost". | 16.4 s |
| s02 Dive, skip, return | s02a | 0 | Camera rises to the Stage's graph; three rule chips in the Stage's words (go deeper, skip visited, return to the caller); the call-stack table appears. | 16.5 s |
| s03 The first dive (ch. Watch it run) | s03a, s03b | 0-10 | Full pace: visit 0 (#1), deeper to 1 (#2), skip 0, deeper to 3 (#3), skip 1, deeper to 2 (#4), 0 and 3 visited. Rule card top, visit-order counter top right, string follows Arjun, plates push onto the call stack with "top: dfs(v)". | 21.8 s |
| s04 Back, and on (ch. Fast-forward) | s04a, s04b | 11-25 | Predict on frame 11 ("Arjun is on 2: go deeper, or go back?"), held 2.5 s; answer "Back · nothing new left at 2"; fast-forward with "▸▸ step N of 25": 3 dives to 4 and back, to 5 and back, calls unwind to 0. | 20.9 s |
| s05 One thread (ch. The answer) — SIGNATURE | s05a, Tara s05b | 25 | Orbiting camera round the finished graph while the string re-traces Arjun's whole walk (0 1 3 2 3 4 3 5) as a glowing thread and each stone turns green in visit order; "visit order 0 1 3 2 4 5"; cost card; Tara's line. | 18.4 s |
| s06 Your turn | s06a | 25 | End card over the green graph: Stage · DFS on a graph. | 9.1 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: O(V + E) time, O(V) space, from the lesson (`content/topics/bfs-dfs.json`): the template's general-graph clause ("on a general graph, O(V + E)") and its recursion-depth note; the template's own headline is the grid O(R·C), so `code/make_data.py` overrides it with the graph form.
Known: the call stack's plates carry no per-plate labels (they crowded); the top call is named beside the pile ("top: dfs(v)").
