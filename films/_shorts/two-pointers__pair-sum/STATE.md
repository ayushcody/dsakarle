# two-pointers/pair-sum (short) · Stage track "Converging" (track id converging, tracer pair-sum)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:45, 104.6 s, no cue/camera warnings or notes, lint 0), review rounds ✔ (3 snapshot rounds), draft render + motion check PASS (3137 frames), board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/two-pointers__pair-sum-prompt.md`; inbox `inbox-gemini/two-pointers__pair-sum/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Exactly eighteen (ch. The problem) | s01a, Tara s01b | 0 | morning toy stall, 7 gifts whose heights climb with price ($1…$15); Tara's gift card $18; 'Which two make $18?' | 17 s |
| s02 Two ends | s02a | 0 | gifts shrink into the counter, nums tiles rise (0-6); Tara → left on 1, Arjun → right on 15; rule card cycles the Stage's 5 rules | 18 s |
| s03 First looks (ch.) | s03a, s03b, s03c (gap 2.5) | 1-6 | 1+15=16, 1 sinks, left → 2; 2+15=17, left → 4; predict on frame 5 '4 + 15 = 19: which pointer moves?', answer 'Move right ←', 15 sinks | 29 s |
| s04 Faster (ch.) | s04a | 7-11 | ▸▸ step N of 13 · 4+10=14, 6+10=16, 8+10 | 10 s |
| s05 The pair (ch.) — SIGNATURE | s05a, Arjun s05b | 12-13 | camera swings round low to the 15 end looking back down the counter; two light trails (teal from 1, indigo from 15) run over the sunk numbers to 8 and 10, which rise found-green; '8 + 10 = 18 · answer [5, 6]'; O(n) time · O(1) space | 22 s |
| s06 Your turn | s06a | 13 | golden hour, end card, Stage · Converging | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). **Cost source:** the Two Pointers lesson template (content/topics/two-pointers.json `template`, tracer two-pointers/pair-sum = this tracer, asserted): O(n) time, O(1) space.
213 words. Predict: frame 5, tag which-pointer-moves. Known: the counter's "looks" (compare frames so far) is derived from the trace's compare steps, not a trace var.
