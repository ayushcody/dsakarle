# linked-lists/insert-after (short; Stage track "Insert")

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:48, no cue/camera warnings, lint 0), review rounds r1/r1b (stills) + r2/r3/r4 (draft boards) ✔, draft render ✔, motion_check PASS.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/linked-lists__insert-after-prompt.md`; inbox `inbox-gemini/linked-lists__insert-after/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 A late carriage (ch. The problem) | s01a, Tara s01b | 0 | morning fair, train 10 20 30 40; the late carriage 25 rolls up on a siding; "25 joins after 20" | 16 s |
| s02 Three rules | s02a | 0 | carriages fold into node boxes; Tara by the head (head), Arjun onto 10 (curr); the Stage's 3 rules (walk / link-new / link-curr) | 21 s |
| s03 Walk there (ch.) | s03a, s03b, s03c | 1-3 | one hop to 20 (hops to position 1: 1 / 1); 25 lowered onto the siding, "not linked in yet"; predict on frame 2 (link-order), held 2.5 s; answer: 25 → 30 draws on | 30 s |
| s04 From above (ch. The swing) — SIGNATURE | s04a, Arjun s04b | 4 | cut to a bird's-eye view: 20's link lifts off 30 and lands on 25; links changed 2; a green route bends through the siding | 16 s |
| s05 The new train (ch.) | s05a | 5 | camera comes down; result 10 → 20 → 25 → 30 → 40; O(n) / O(1); back into carriages | 17 s |
| s06 Your turn | s06a | 5 | end card, Stage · Insert | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js, incl. the trace's written-link count); time/space from the lesson template.
Rig: `scenes/ins.js` draws links straight from each frame's link list (kept / drawn on / swung). No fast-forward: the trace has no repeated steps (6 frames).
Known: from the front view the short 25 → 30 link is partly hidden behind the 25 box until the bird's-eye shot; "two link writes" (s05a) is the trace's 2 changed links and the template note.
