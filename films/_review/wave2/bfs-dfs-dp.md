# Wave 2: bfs-dfs-dp

All 12 films: checker PASS, build OK (no text-size failures seen).

| Film | Est. length | Page content added | Narration fixes |
|---|---|---|---|
| _lessons/bfs-dfs | 4:58 (build 5:04) | Hook hero + 3 lines; one-loop beat (4 lines); real uses (3); metaphor (3 incl. hand click); picture still with callouts cued at cells 1,0 / 0,2 / 1,1; recognise (4 use + "Not this" + Dijkstra); traps (3); cost (3); recap (3 + self-test hand line) | 3 beats (coordinates to "row r, column c"); cut one sentence in s03c to stay under 300 s |
| _lessons/dynamic-programming | 4:47 (build 4:53) | Hook hero + 3; last-move beat (3); uses (2); spreadsheet metaphor (3); picture still cued at cells 1,3 / 2,2 / 2,3; recognise (use + Not this + greedy/recursion); traps (greedy coins + fill order); cost (3); recap (3 + self-test) | none needed in narration |
| bfs-dfs/bfs-grid | 2:19 (long_reason added) | n/a | 6 beats: 19 coordinates, "distance plus one", "negative one"; r_discover/r_done cues updated |
| bfs-dfs/islands | 2:18 (long_reason added) | n/a | 4 beats: coordinates; cues updated |
| bfs-dfs/dfs-graph | 1:50 | n/a | none flagged |
| dynamic-programming/lis | 1:44 | n/a | "all 1s" to "all ones" |
| other DP shorts (climb-stairs, coin-change, edit-distance, knapsack, lcs, unique-paths) | 1:37 to 1:57 | n/a | none flagged; scanned. unique-paths build failed on an ambiguous cue (f9 "so 3" matched earlier text); fixed to "left is 1, so 3" |

Total narration fixes: 14 beats across 4 films (coordinates and operators) plus 1 in lis.

## Problems
- The cost bar (`cost` cue) is only drawn on stage scenes (film-runtime.js draws plan.costs in the stage branch), so on page-layout Cost beats it never shows. I kept a `cost` cue and a text line "Time and space: O(R · C)" so the content shows anyway. Kit owner: render costs on page segments if the card is wanted there.
- Spoken coordinates lengthen bfs-grid and islands to 2:19 and 2:18. Both carry a `long_reason`.
- Shape-scene callouts in the picture still overlap the composite's own panel titles (lesson shape data and kit layout, not storyboard).
- Cue names `f8`, `f9` are reserved for frames; used `one`/`two` in page beats instead. Callout cues for the shape still are named by target tail ("1,0", "2,3").

## Stills worth showing (light)
- /tmp/claude-0/-home-user/fb6bdca6-7eda-5d44-93d8-893c1deae47e/scratchpad/st-bfs/light-24_2.png (hook hero + lines)
- /tmp/claude-0/-home-user/fb6bdca6-7eda-5d44-93d8-893c1deae47e/scratchpad/st-bfs/light-224.png (recognise)
- /tmp/claude-0/-home-user/fb6bdca6-7eda-5d44-93d8-893c1deae47e/scratchpad/st-dp/light-238_2.png (greedy trap)
- /tmp/claude-0/-home-user/fb6bdca6-7eda-5d44-93d8-893c1deae47e/scratchpad/st-dp/light-104_3.png (picture with callouts on the right cells)
