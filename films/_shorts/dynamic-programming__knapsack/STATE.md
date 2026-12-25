# dynamic-programming/knapsack (short) · Stage track `knapsack` "0/1 knapsack: take it or leave it"

Status: storyboard ✔, scenes ✔, stand-in build ✔ (104.3 s (1:44), no cue/camera warnings, lint 0), snapshot review rounds ✔, draft render + motion_check PASS, board/phone/gray reviewed ✔. Waiting for Gemini voice.
Stand-in length: 104.3 s (1:44); 212 words; 10 clips (Arjun s01b, Arjun s05b).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/dynamic-programming__knapsack-prompt.md`; inbox `inbox-gemini/dynamic-programming__knapsack/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Take it or leave it (ch. The problem) | s01a, Arjun s01b | 0 | the fort store room: three crates (w2 v3, w3 v4, w4 v5), Tara’s satchel "holds weight 5"; on Arjun’s line the heaviest crate (heaviest first) lifts off the floor, "heaviest first: value 5" | 16.7 s |
| s02 A table of bags | s02a | 0-1 | the upright 4 x 6 shelf (rows: items, columns: capacity); rules (init, base) land as named; row 0 and column 0 fill with 0 | 15.7 s |
| s03 Skip or take (ch. Watch it run) | s03a | 2-4 | full pace: dp[1][1] too heavy, copies above; dp[1][2] coral, "skip" (above) and "take +3" (up and back by weight 2) amber with arcs, max(skip 0, take 3) = 3 | 18.2 s |
| s04 Row by row (ch. Fast-forward) | s04a, s04b, s04c | 5-25 | ff 5-23 (>= 0.42 s a frame) with step counter and cells-filled gauge; predict on frame 24 "dp[3][5]: skip or take?" (Take it / Skip it) held 2.5 s; answer Skip it, max(7, 5) = 7 | 25.2 s |
| s05 Seven (ch. The answer) — SIGNATURE | s05a, Arjun s05b | 26 | the trail climbs back through the shelf (skip: up; take: up and back), cells turn found-green, and crates 1 and 2 drop into Tara’s satchel; "items 1 + 2 · weight 5 / 5 · value 7"; cost card | 17.8 s |
| s06 Your turn | s06a | 26 | dusk, end card, Stage · 0/1 knapsack: take it or leave it | 9.7 s |

Truth: every value on screen comes from `data/trace.json` via `code/make_data.py` (scenes/data.js); the rig files (run.js, hudkit.js) live in this folder only; fort.js and tree.js are the DP lesson's, copied unchanged.
Cost: No template or worked example in the lesson covers knapsack. O(n · W) time and space are derived from the lesson's own definition (one cell per (item, capacity) pair, each filled once); the definition text is asserted in make_data.py, and the 24 cells match the trace's gauge (asserted).
Known issues: The cost is derived, not quoted (see Cost). In s04 the 'take +5' pill on frame 24 partly covers the dp[3][1] plaque below it during the predict. Arjun has both character lines (s01b, s05b); Tara has none.
