# bst/insert

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, snapshot review rounds, draft render and board review. Waiting for Gemini voice. (These notes were written during the lead's review on 2026-12-16; the build agent had not left any.)
Stand-in length: 103.0 s (1:43); 209 words; 10 clips. Stage track: `insert` "Insert" (preset "Insert 7": tree 8 3 10 1 6 14, new value 7).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/bst__insert-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Door seven (ch. The problem) | s01a, Tara s01b | 0 | Afternoon in Arjun's garden: six doors (8 3 10 1 6 14) as a tree; a coral door 7 waits at the front; card "where does door 7 go?"; Tara's line. | 14.9 s |
| s02 Walk, then hang | s02a | 0 | The doors shrink into the Stage's node tiles; the new node 7 floats beside the root; Arjun steps in as curr; four rules land in the Stage's words (make the new node, smaller, bigger, curr is empty). | 24.6 s |
| s03 Down the garden (ch. Watch it run) | s03a-b | 1-5 | Full pace: compare 7 with 8, go left (10 and 14 grey); with 3, go right (1 greys); with 6. Tara trails as parent; vars card val / curr / parent. | 13.9 s |
| s04 An empty spot (ch. Pause and predict) | s04a-b | 6-7 | 6 has no right child, curr = null; the trace's predict on frame 6, "Which node will 7 hang under?", held 2.5 s → 6; 7 drops in as 6's right child, the one new link coral. | 18.3 s |
| s05 Still sorted (ch. The result) — SIGNATURE | s05a, Arjun s05b | 8 | The tiles rise back into doors; a green wave reads them left to right: 1 3 6 7 8 10 14; cost card O(h) time · O(1) space, "about O(log n) if balanced, O(n) in the worst case"; Arjun's line. | 23.4 s |
| s06 Your turn | s06a | 8 | End card over the garden: "Step through it yourself", Stage · Insert. | 8.0 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); the sorted row is the in-order read of the trace's final tree. Cost: the BST lesson template in `content/topics/bst.json` (its tracer is this one): O(h) time, O(1) space.
Review fixes (2026-12-16): rule chips no longer cover the floating node 7 in s02; name pills stand beside the walker at nodes that have children, so no node number is hidden (bk.js, also in bst/search and bst/delete).
Known: the trace also has predicts on frames 1, 3 and 5; the short uses frame 6's.
