# linked-lists/delete (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:45, no cue/camera warnings, lint 0), review rounds r1/r1b/r1c/r1d (stills) + r2 (draft board) ✔, draft render ✔, motion_check PASS.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/linked-lists__delete-prompt.md`; inbox `inbox-gemini/linked-lists__delete/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 A wobbly wheel (ch. The problem) | s01a, Tara s01b | 0 | late-afternoon fair, train 10 20 30 40; "take out 30" | 19 s |
| s02 Two walkers | s02a | 0 | carriages fold into node boxes; the dummy D appears ("stand-in, holds no data"); Tara onto D (prev), Arjun onto 10 (curr); the Stage's 3 rules (search / advance / bypass) | 20 s |
| s03 In step (ch.) | s03a | 1-2 | "10 ≠ 30" beside curr; both hop on together | 14 s |
| s04 Found it (ch.) | s04a, s04b, s04c | 3-6 | ▸▸ step counter, "20 ≠ 30", both move, "30 = 30" green; predict on frame 5 (where-prev-points), held 2.5 s; answer 20 → 40: the link arches over 30, which slides back off the line | 24 s |
| s05 A shorter train (ch.) — SIGNATURE | s05a, Arjun s05b | 7 | cut low at rail height under the arch 20 → 40; Arjun hops off 30, which fades away (the trace drops it); green wave as the camera rises; head on 10; 10 → 20 → 40; O(n) / O(1); back into carriages | 20 s |
| s06 Your turn | s06a | 7 | end card, Stage · Delete | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); the search chip is the trace's `vars.curr` against the preset target; time/space from the lesson template.
Rig: `scenes/del.js` draws links straight from each frame's link list; a link that skips a node arches over it.
Known: Tara is soft-focus in the foreground of the low signature shot (depth of field); the dummy stays on screen greyed at the end (the trace marks it discarded, not removed).
