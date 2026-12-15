# bfs-dfs/bfs-grid

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check PASS, board reviewed after the last visual fix. Waiting for Gemini voice.
Stand-in length: 102.9 s (1:43); 204 words; 11 clips. Stage track: `bfs-grid` "BFS on a grid" (preset "Detour round a wall": S..#, .#.., ...E).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/bfs-dfs__bfs-grid-prompt.md`; inbox `inbox-gemini/bfs-dfs__bfs-grid/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Water for the far corner (ch. The problem) | s01a, Tara s01b | 0 | Golden afternoon at the rice field in the trace's shape (stone walls at (0,3), (1,1)); Tara walks to the sluice gate by S; "S to E: how many steps?"; on her line she lifts the plank and water runs into S. | 14.2 s |
| s02 A ripple and a queue | s02a | 0 | The paddies fold into the Stage's grid as the camera rises; the queue trough below holds 0,0; three rule chips in the Stage's words (pop, discover, skip). | 15.7 s |
| s03 The first ring (ch. Watch it run) | s03a, s03b | 0-8 | Full pace: S 0, pop, (0,1)=1, (1,0)=1, pop, (0,2)=2, wall skip (red ring), S skip, pop. Rule card top, "cells reached" (gauge) top right; cells fly in and out of the queue. | 19.9 s |
| s04 Faster (ch. Fast-forward) | s04a-c | 9-35 | "▸▸ step N of 36" bottom right; predict on frame 23 (queue 2,1 (3) · 1,3 (4) · 2,2 (4): next out?), held 2.5 s; answer 2,1 "joined first: the three"; fours pop, E gets 5. | 26.0 s |
| s05 Five steps (ch. The answer) — SIGNATURE | s05a, Arjun s05b | 36 | Grid turns back into the field; water floods paddy by paddy in the trace's distance order 0-5 while the camera cranes up overhead; the found cells (shortest path) light green S → E round the wall; "E = 5 steps"; cost card; Arjun's line. | 18.0 s |
| s06 Your turn | s06a | 36 | End card over the flooded field: Stage · BFS on a grid. | 9.1 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); the flood order is the final frame's distance table, the path the final frame's found marks.
Cost: lesson template (`content/topics/bfs-dfs.json`, template.tracer = bfs-dfs/bfs-grid): "O(R·C) on an R × C grid…" time, "O(R·C) for the distance table…" space (the card shows the grid part).
Known: Tara is small from the high run camera (she stands beside the board). The init rule ("Stamp S with distance 0 and queue it") is narrated and shown on the rule card but not a chip (the format allows 3 chips).
