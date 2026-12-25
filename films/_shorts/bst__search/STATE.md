# bst/search

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, several snapshot review rounds, draft render + motion_check PASS, board reviewed after the last visual fix. Waiting for Gemini voice.
Stand-in length: 99.5 s (1:40); 200 words; 10 clips. Stage track: `search` "Search" (preset "Find 6").
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/bst__search-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Door six (ch. The problem) | s01a, Tara s01b | 0 | Afternoon in Arjun's garden: nine wooden doors (8 3 10 1 6 14 4 7 13) rise on the lawn as the tree; door 6 (the key) turns coral; card "a parcel for door 6"; Tara's line. | 14.5 s |
| s02 Higher or lower | s02a | 0 | The doors shrink into the Stage's node tiles; teal/indigo pads under the smaller and bigger subtrees as named; the four rules land in the Stage's words (2x2 at the top). | 22.6 s |
| s03 Left at eight (ch. Watch it run) | s03a-b | 0-2 | Full pace: Arjun walks as curr; key card (key 6, curr, nodes still possible 9); compare with 8 (coral); go left: 10, 14, 13 grey out, the path turns teal, Arjun to 3, 5 still possible. | 18.2 s |
| s04 Left or right? (ch. Pause and predict) | s04a-b | 3-4 | Compare with 3; the trace's predict on frame 3, "6 > 3. Go left or right?", held 2.5 s → "Go right"; 1 greys out, Arjun to 6, 3 still possible. | 14.8 s |
| s05 The door opens (ch. The result) — SIGNATURE | s05a, Arjun s05b | 5-6 | Compare with 6, found: the tiles rise back into doors; the ruled-out doors swing shut and their lanterns go out branch by branch while the camera cranes down the teal path to door 6, which swings wide open, found-green; gauge strip 9 → 5 → 3 → 1; cost card O(h) time · O(1) space; Arjun's line. | 21.4 s |
| s06 Your turn | s06a | 6 | End card over the garden at dusk (door 6 open, ruled-out lanterns dark): "Step through it yourself", Stage · Search. | 8.0 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js): doors keyed by node id, x = in-order rank; the gauge is the trace's "Nodes still possible". Cost: the BST lesson template's tracer is bst/insert, so time/space come from the lesson's worked example "Search in a Binary Search Tree" (bst.json, tracer bst/search): O(h) time, O(1) space.
Known: The trace has its own predict on frame 1 too; the short uses frame 3's.
Review fix (2026-12-16): name pills stand beside the walker at nodes that have children, so no node number is hidden (bk.js); draft re-rendered, lint 0, motion_check PASS.
