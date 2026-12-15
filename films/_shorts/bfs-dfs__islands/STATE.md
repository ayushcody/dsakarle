# bfs-dfs/islands

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check PASS, board/phone/gray reviewed after the last visual fix. Waiting for Gemini voice.
Stand-in length: 99.9 s (1:40); 200 words; 10 clips. Stage track: `islands` "Number of islands: flood fill" (preset "Four islands": 11000 / 11001 / 00100 / 00011; trace 29 frames).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/bfs-dfs__islands-prompt.md`; inbox `inbox-gemini/bfs-dfs__islands/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Count the islands (ch. The problem) | s01a, Tara s01b | 0 | The valley's paddy field in the trace's shape after rain: water floods the low paddies, earth-brown land blocks stand out (the 1s); Tara at the edge; "how many islands?". | 13.3 s |
| s02 Scan, then fill | s02a | 0 | The field folds into the Stage's grid (land sand, water blue, 1/0); three rule chips in the Stage's words (scan, island, push); islands counter 0; the stack's place at the right. | 18.8 s |
| s03 Island A (ch. Watch it run) | s03a, s03b | 0-8 | Full pace: scan ring on (0,0); new island, count 1, A, pushed; pop; (0,1), (1,0) labelled A and pushed (tiles drop on the pile); pop the newest (1,0); label (1,1); pop, pop: stack empty. Rule card, islands counter. | 21.0 s |
| s04 On with the scan (ch. Fast-forward) | s04a, s04b | 9-27 | Predict on frame 9 (scan at (0,1): new island, or counted?), held 2.5 s; answer "Already counted · it carries A"; fast-forward with "▸▸ step N of 28": skip, skip, B at (1,4), C at (2,2), D at (3,3) fills (3,4), the scan ends. | 21.2 s |
| s05 Four flags (ch. The answer) — SIGNATURE | s05a, Arjun s05b | 28 | Back over the flooded field: the camera glides across the water left to right while each island in count order grows a green turf with its letter flag (A, B, C, D) and Tara hops from island to island; counter ticks 1-4; "4 islands · A B C D"; cost card; Arjun's line. | 16.0 s |
| s06 Your turn | s06a | 28 | End card over the four flagged islands: Stage · Number of islands: flood fill. | 9.5 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); island letters and count order from the final frame's labels and vars.count.
Cost: O(R·C) time, O(R·C) space from the lesson's worked example "Number of Islands" (`content/topics/bfs-dfs.json` examples: "O(R·C) for the seen table and recursion"); the lesson template runs bfs-grid, not this tracer.
Known: in s01 Tara stands at the field's near edge on a water paddy (reads as wading). The flags float above the island centres (no pole).
