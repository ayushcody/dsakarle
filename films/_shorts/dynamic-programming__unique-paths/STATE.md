# dynamic-programming/unique-paths (short) · Stage track `paths` "Two dimensions: grid paths"

Status: storyboard ✔, scenes ✔, stand-in build ✔ (103.4 s (1:43), no cue/camera warnings, lint 0), snapshot review rounds ✔, draft render + motion_check PASS, board/phone/gray reviewed ✔. Waiting for Gemini voice.
Stand-in length: 103.4 s (1:43); 210 words; 10 clips (Arjun s01b, Tara s05b).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/dynamic-programming__unique-paths-prompt.md`; inbox `inbox-gemini/dynamic-programming__unique-paths/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Routes to the well (ch. The problem) | s01a, Arjun s01b | 0 | the fort courtyard, 3 x 4 stones, Arjun at the top-left, the well past the bottom-right; card "3 rows x 4 columns" | 18.7 s |
| s02 Edges first | s02a | 0-1 | the stones become the table; rules (init, edges) land as named at the top; first row and column fill with 1 | 16.1 s |
| s03 One stone (ch. Watch it run) | s03a | 2-3 | full pace, close: dp[1][1] coral, "above" and "left" amber with arcs, formula dp[1][1] = 1 + 1 = 2 | 16.6 s |
| s04 Row by row (ch. Fast-forward) | s04a, s04b, s04c | 4-13 | ff with step counter and cells-filled gauge; predict on frame 12 "What goes in dp[2][3]?" held 2.5 s; answer 10 | 20.4 s |
| s05 Ten routes (ch. The answer) — SIGNATURE | s05a, Tara s05b | 14 | top-down; the 10 real routes draw one by one ("routes n / 10"), Arjun walks one to the well; cost card | 22.4 s |
| s06 Your turn | s06a | 14 | dusk, end card, Stage · Two dimensions: grid paths | 8.1 s |

Truth: every value on screen comes from `data/trace.json` via `code/make_data.py` (scenes/data.js); the rig files (run.js, hudkit.js) live in this folder only; fort.js and tree.js are the DP lesson's, copied unchanged.
Cost: O(m · n) time · O(m · n) space from the lesson's template, whose tracer is unique-paths (content/topics/dynamic-programming.json), asserted in make_data.py.
Known issues: With all 10 routes drawn the threads overlap on shared edges (intended: the bundle shows how many routes share each stone); in gray the two route colours read as one, and the counter carries the count.

Review fix 2026-12-16: s03 pills: "above" now lies on cell (0, 1) and "left" on cell (1, 0), anchored to the stone, for the whole time they show (it sat over column 2 before). Narration unchanged. Draft re-rendered (103.4 s), no cue/camera warnings, lint 0, motion_check PASS, board re-checked.
