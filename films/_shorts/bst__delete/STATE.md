# bst/delete

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check PASS, board reviewed after the last visual fix. Waiting for Gemini voice.
Stand-in length: 104.6 s (1:45); 213 words; 10 clips. Stage track: `delete` "Delete" (preset: two children, delete 3).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/bst__delete-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Door three goes (ch. The problem) | s01a, Tara s01b | 0 | Nine doors (8 3 10 1 6 4 7 14 13); door 3 turns coral, "door 3 must go"; on Tara's line its two paths (to 1 and 6) glow. | 15.2 s |
| s02 Borrow the next one | s02a | 0 | Doors shrink into the Stage's node tiles; Arjun (curr) steps in; the Stage's rules land one at a time in its own words (case, successor, copy, relink). | 20.3 s |
| s03 Find three (ch. Watch it run) | s03a-b | 0-3 | Compare at 8, go left (10 14 13 grey), Tara onto 8; 3 found-green; key/curr/parent card. | 14.7 s |
| s04 Which successor? (ch. Pause and predict) | s04a-b | 4-5 | Case: two children; the trace's predict on frame 4, "3 has two children. Which node is its successor?", held 2.5 s → 4 "right once, then left as far as you can"; 4 coral with a succ pill, succ row on the card. | 19.5 s |
| s05 The hand-over (ch. The result) — SIGNATURE | s05a, Arjun s05b | 6-8 | Tiles rise back into doors, camera orbits the left of the garden; an amber "4" plate flies from the successor's door into the door that held 3 (now amber, reading 4); the old door 4 sinks into the lawn, lantern out; in-order row 1 4 6 7 8 10 13 14 fills; cost card; Arjun's line. | 26.9 s |
| s06 Your turn | s06a | 8 | End card over the garden at dusk (door 4 amber where 3 was): "Step through it yourself", Stage · Delete. | 8.0 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); the copied value is the trace's frame 6 values map, the row the trace's final tree in order. Cost: the BST lesson template's tracer is bst/insert, so time/space come from the lesson's worked example "Delete Node in a BST" (tracer bst/delete): O(h) time, O(1) space.
Known: the trace also has a predict on frame 3 (which case); the short uses frame 4's. In s05 the old door 4 is semi-transparent while it sinks (by design). 104.6 s is within the 108 s limit.
Review fix (2026-12-16): name pills stand beside the walker at nodes that have children, so no node number is hidden (bk.js); draft re-rendered, lint 0, motion_check PASS.
