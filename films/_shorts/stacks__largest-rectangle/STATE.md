# stacks/largest-rectangle (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:46, 105.7 s, no cue/camera warnings, lint 0), review rounds ✔ (r1-r3), draft render (1:45.7) + motion check PASS, board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/stacks__largest-rectangle-prompt.md`; inbox `inbox-gemini/stacks__largest-rectangle/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Six piles (ch. The problem) | s01a, Tara s01b | 0 | six piles of the canteen's plates rise to 2 1 5 6 2 3; Tara walks along them and asks | 13 s |
| s02 Open bars | s02a | 0 | piles grow into the site's bars (height on top, index below); the empty stack of open bars; the Stage's rules as chips (compare / pop / measure) | 18 s |
| s03 The first rectangle (ch. Push, pop, measure) | s03a | 1-5 | bar 0 pushed; bar 1 shorter: bar 0 pops; coral frame "area 2", best 2; bar 1 pushed | 15 s |
| s04 How wide? (ch. Fast-forward) | s04a, s04b, s04c (gap 2.5) | 6-15 | ▸▸ step counter; bars 2, 3 pushed; bar 3 pops (area 6); predict on frame 14 (rect-width: 3 / 1 / 2 → 2), answer: area 10, best 10 | 29 s |
| s05 The best area (ch.) — SIGNATURE | s05a, s05b | 16-30 | bars 4, 5 pushed; the height-0 sentinel closes 5, 4, 1 (areas 3, 8, 6); glide as the best rectangle over bars 2-3 rises found-green, "area 10"; O(n) / O(n) | 23 s |
| s06 Your turn | s06a | 30 | dusk, end card, Stage · Largest rectangle | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: no template or worked example in content/topics/stacks.json runs largest-rectangle. **Time** O(n) is taken from the template's monotonic-stack note (each index pushed and popped once); **space** O(n) from the template.
Words: 215 (at the top of the range; stand-in 105.7 s, under the 108 s gate).
Known issues: a popped slab lifts out above the pile and briefly passes behind the counter card (its label edge peeks out); Arjun stands over the index digit of his bar; the found-green rectangle's glass fill is faint in light theme (the frame rails and the green bars carry it); the s05 fast-forward runs frames 25-30 quickly (about 0.3-0.5 s apart).
