# linked-lists/traverse (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:43, no cue/camera warnings, lint 0), review rounds r1/r1b/r1c (stills) + r2 (draft board) ✔, draft render ✔, motion_check PASS.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/linked-lists__traverse-prompt.md`; inbox `inbox-gemini/linked-lists__traverse/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Count the crates (ch. The problem) | s01a, Tara s01b | 0 | afternoon fair, train 3 5 8 2 (crates); couplings light coral one by one; "total crates: ?" | 18 s |
| s02 Walk and add | s02a | 0 | carriages fold into node boxes; Tara by the head (head), Arjun onto 3 (curr); total 0; the Stage's 3 rules (visit / advance / check) | 19 s |
| s03 First step (ch.) | s03a | 1-2 | visit 3 at full pace ("+3", total 0 → 3), then the hop along the arrow onto 5 | 13 s |
| s04 Faster (ch. Fast-forward) | s04a, s04b, s04c | 3-8 | ▸▸ step counter, totals 8 / 16 / 18; predict on frame 7 (next-node: "Off the end (null)" / "Back to the head"), held 2.5 s; answer: curr drops onto null | 25 s |
| s05 The total (ch.) — SIGNATURE | s05a, Arjun s05b | 9-10 | cut low by the buffer stop looking back up the train; the four crate numbers arc onto a tally board that counts 3, 8, 16, 18 and lands green; O(n) / O(1); back into carriages | 20 s |
| s06 Your turn | s06a | 10 | end card, Stage · Traverse | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); time/space from the lesson template (`content/topics/linked-lists.json` → template).
Rig: `scenes/trav.js` (fractional-frame rig, as the pilot's rev.js). Tara holds the head and never moves (the trace's head pointer stays on n0).
Known: the tally-board numbers in flight are small at the far end of the train; the "null" label floats over the buffer stop while it morphs back (same as the pilot).
