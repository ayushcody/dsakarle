# prefix-sum/range-sum (short) · Stage track "Range sum queries" (tracer prefix-sum/range-sum)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:42, 102.2 s, 207 words, no cue/camera warnings or notes, lint 0), review rounds ✔ (5 snapshot rounds `../prefix-sum__range-sum.stand-in/keyframes/r1`-`r5`), draft render + motion check PASS (3067 frames), board/phone/gray ✔ (`keyframes/board`).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/prefix-sum__range-sum-prompt.md`; inbox `inbox-gemini/prefix-sum__range-sum/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Six slabs (ch. The problem) | s01a, Tara s01b | 0 | morning road to the market; six slabs 3 -1 4 1 5 9 pulse as named; Arjun arrives; a coral frame hops over the trace's three queries, 'sum(2..4) ?' | 18 s |
| s02 Totals once | s02a | 0 | camera cranes up; slabs = nums row; prefix row (7 cells, half a cell over) rises, prefix[0] = 0; the Stage's 3 rules (init / build / query) stack on the rule card | 20 s |
| s03 Build once (ch.) | s03a | 1-6 | i walks nums; prefix[1] = 0 + 3 = 3, prefix[2] = 3 + (-1) = 2 at full pace; then ▸▸ step N of 12 (0.6 s a frame): 6, 7, 12, 21 | 12 s |
| s04 One subtraction (ch. Ask a stretch) | s04a, s04b, s04c (gap 2.5) | 7-10 | l, r and the window on 2..4; prefix[5] and prefix[2] lift amber; 12 − 2 = 10; predict on frame 8 (which-cells, the trace's 3 options) held; answer prefix[2] − prefix[0] = 2 − 0 = 2 | 27 s |
| s05 Three answers (ch.) — SIGNATURE | s05a, Arjun s05b | 11-12 | 21 − 6 = 15; camera cranes to look straight down; the three questions replay, two amber cells lift and the stretch washes green each time, strip 10 · 2 · 15; cost card | 17 s |
| s06 Your turn | s06a | 12 | end card over the road, Stage · Range sum queries | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). **Cost source:** the Prefix Sum lesson template runs this tracer (asserted), so time "O(n) to build, O(1) per query" and space "O(n)" are the template's.
Known: the s01 slab digits are the smallest text in the film (wide establishing shot, above the 40 px floor); the predict card's options sit in two rows so each stays at 44 px.
