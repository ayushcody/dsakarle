# vectors/pop-back (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:47, no cue/camera warnings, lint 0), review rounds ✔, draft render + motion check PASS, board/phone ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/vectors__pop-back-prompt.md`; inbox `inbox-gemini/vectors__pop-back/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Cousins go home (ch. The problem) | s01a, Tara s01b | 0 | the 16-room flat, 9 in use; cousins leave last-in first-out; Tara's question | 15 s |
| s02 Pop, then check | s02a | 0 | rooms fold into 16 slots holding 9 values; the Stage's two rules as chips | 17 s |
| s03 Popping (ch.) | s03a | 1-8 | pop 5 + keep check at full pace, then pops 6 2 8 fast-forwarded; popped values ghost in their slots; Tara (size) steps back | 18 s |
| s04 A quarter full (ch.) | s04a, s04b (gap 2.5), Arjun s04c, s04d | 9-18 | predict on frame 9 (shrink-or-keep), answer 'Shrink to capacity 8'; Arjun copies 7 3 9 4, switch + free; pop 4, keep | 34 s |
| s05 Pops are cheap (ch.) — SIGNATURE | s05a | 19 | camera glides down the half-full array (tally pops 6 · copies 4); O(1) per pop · O(n) space; the flat of 8 rises | 14 s |
| s06 Your turn | s06a | 19 | dusk, end card, Stage · Pop back | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); time/space from the lesson template.
Trimmed 2026-12-12 to 219 words (from 246) so the stand-in is 1:47 (107.3 s), leaving room for a slower real voice under the 120 s cap.

Review fixes 2026-12-16: s03's step counter moved to the right, under the counter card, clear of 'Tara · size'; s04's predict card is two lines and clears the counter card; while copying, Arjun's pill sits over the next empty slot instead of the number just copied; s05's tally moved down, clear of Tara's pill. Narration unchanged. 107.3 s, lint 0, motion check PASS, board `keyframes/final`.
