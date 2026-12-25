# trees/level-order

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, several snapshot review rounds, draft render + motion_check PASS, board reviewed after the last visual fix. Waiting for Gemini voice.
Stand-in length: 100.1 s (1:40); 201 words; 10 clips. Stage track: `level` "Level by level" (preset "Classic: 3, 9, 20, null, null, 15, 7").
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/trees__level-order-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Row by row (ch. The problem) | s01a, Tara s01b | 0 | Photo time at the lantern festival: the crew stands in the tree's shape under the hanging lanterns; each named row hops and its lanterns light ("the head, then her helpers, then theirs"); helper strings draw on Tara's line. | 14.9 s |
| s02 A waiting line | s02a | 0 | The crew walks off; the lanterns lower into the Stage's tree; a bench appears with the queue's first tag, 3; the four loop rules land as named, in the Stage's words (2x2 at the bottom). | 17.2 s |
| s03 Row one (ch. Watch it run) | s03a-c | 0-8 | Full pace: size card 1; 3 leaves the bench and flies to its lantern, written into row 1; 9 and 20 drop onto the bench (front/back pills). Predict on frame 6 (held 2.5 s): "Queue 9, 20. Who leaves first?" → "9 at the front"; 9 comes off and is written. | 24.3 s |
| s04 Faster (ch. Fast-forward) | s04a | 9-19 | Fast-forward with "▸▸ step N of 20" in the size card: 20 written, 15 and 7 join, row 2 done, 15 and 7 written, row 3 done, the bench empties. | 15.1 s |
| s05 The photo (ch. The result) — SIGNATURE | s05a, Arjun s05b | 20 | The lanterns glide out of the tree into three straight rows (3; 9, 20; 15, 7), each row turning green and pulsing as it is named, a photo flash, camera craned square on; rows HUD green; cost card O(n) time · O(w) space; Arjun's line. | 19.9 s |
| s06 Your turn | s06a | 20 | End card over the three green rows: "Step through it yourself", Stage · Level by level. | 8.7 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); rows HUD from the trace's group frames and vars.level, queue tags from the trace's queue. Cost: the Binary Trees lesson template's tracer is dfs-order, so time/space come from the lesson's own worked example "Binary Tree Level Order Traversal" (trees.json, tracer trees/level-order): O(n) time, O(w) space.
Known: as the end card fades in (s06, ~92 s) the top two rows show through it for about half a second. In s03 the predict card replaces the rule card while it is held.

Review fix 2026-12-16: rebuilt and re-rendered on the current tk.js (the old draft was stale); no source changes. Narration unchanged. Draft re-rendered (100.1 s), no cue/camera warnings, lint 0, motion_check PASS, board re-checked.
