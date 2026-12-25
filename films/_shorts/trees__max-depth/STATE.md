# trees/max-depth

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, several snapshot review rounds, draft render + motion_check PASS, board reviewed after the last visual fix. Waiting for Gemini voice.
Stand-in length: 106.6 s (1:47); 214 words; 12 clips. Stage track: `depth` "Maximum depth".
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/trees__max-depth-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 How deep? (ch. The problem) | s01a, Arjun s01b | 0 | Lantern night: five lanterns on strings within strings (3; 9, 20; 15, 7); a coral plumb line drops beside them on "how deep"; card "the most lanterns on one path, top to bottom"; Arjun's line. | 13.7 s |
| s02 Ask both sides | s02a | 0 | The lanterns lower into the Stage's tree (rows ring coral as named); the Stage's four rules land as named: ask left / ask right / a null side has depth 0 / return 1 + the deeper side. | 17.6 s |
| s03 Down to nine (ch. Watch it run) | s03a-c | 0-4 | Full pace: depth(3), curr hops to 9, its null stubs light "null: 0" left then right, 9 answers "depth 1"; call stack notes (depth(9), depth(3)) and the sides card (left / right → returns). | 19.6 s |
| s04 Down the right (ch. Pause and predict) | s04a-c | 5-14 | Fast-forward with "▸▸ step N of 15" through 20's subtree (15 and 7 answer 1). Predict on frame 13 (held 2.5 s): "Sides gave 1 and 1. What does depth(20) return?" → "2 · Take the deeper side (1) and add 1 for 20 itself: 2." | 22.3 s |
| s05 Three deep (ch. The result) — SIGNATURE | s05a, Tara s05b | 15 | The answers rise: number tags float up the links from the leaves to their parents, then 20's 2 to the root, which answers "depth 3"; the camera cranes to the side where a three-notch depth ruler stands, and the trace's deepest path 3 → 20 → 15 lights green against it; cost card O(n) time · O(h) space; Tara's line. | 24.9 s |
| s06 Your turn | s06a | 15 | End card over the hanging lanterns (deepest path green): "Step through it yourself", Stage · Maximum depth. | 8.4 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); the call stack is curr and its ancestors in the trace's tree (the open calls); the predict's "sides gave" numbers are the children's own depth annotations at frame 13. Cost: the Binary Trees lesson template's tracer is dfs-order, so time/space come from the lesson's worked example "Maximum Depth of Binary Tree" (trees.json, tracer trees/max-depth): O(n) time, O(h) space.
Known: stand-in is 106.6 s, close to the 108 s limit; a slower Gemini read could pass it (the s02 line is the one to trim first). In the crane shot 7's lantern sits partly behind 15's tag.

Review fix 2026-12-16: curr fades across when it changes side (7 to 20), so it never crosses 20's number; in s05 curr stands above the root, clear of the rising tags, and the 1s rising to 20 stay below its "depth 2" tag; s02 rule chips raised so chip 4 clears node 7. Narration unchanged. Draft re-rendered (106.6 s), no cue/camera warnings, lint 0, motion_check PASS, board re-checked.
