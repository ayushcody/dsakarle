# vectors/push-back (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:47, no cue/camera warnings, lint 0), review rounds ✔, draft render + motion check PASS, board/phone ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/vectors__push-back-prompt.md`; inbox `inbox-gemini/vectors__push-back/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Six cousins, four rooms (ch. The problem) | s01a, Tara s01b | 0 | hill village, a flat of 4 rooms between neighbours; Tara's question | 15 s |
| s02 Size and capacity | s02a | 0 | rooms fold into 4 slots; size 0 / capacity 4; the Stage's rules as chips | 18 s |
| s03 Filling up (ch.) | s03a | 1-8 | push 7 at full pace, then 3 5 8 fast-forwarded; Tara (size) walks to the next free slot | 15 s |
| s04 No free slot (ch.) | s04a, s04b (gap 2.5), Arjun s04c, s04d | 9-18 | predict on frame 9 (room-or-resize), answer; new array of 8, Arjun copies 7 3 5 8, switch + free; push 9, push 2 | 32 s |
| s05 Cheap on average (ch.) — SIGNATURE | s05a | 19 | the copies stack as a brick tower against the 2-per-push limit line; O(1) amortised / O(n); flat of 8 rises | 18 s |
| s06 Your turn | s06a | 19 | dusk, end card, Stage · Push back | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); time/space from the lesson template.
Trimmed 2026-12-12 to 217 words (from 247) so the stand-in is 1:47 (106.5 s), leaving room for a slower real voice under the 120 s cap.
