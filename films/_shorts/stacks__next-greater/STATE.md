# stacks/next-greater (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:40, 100.3 s, no cue/camera warnings, lint 0), review rounds ✔ (r1-r5), draft render + motion check PASS, board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/stacks__next-greater-prompt.md`; inbox `inbox-gemini/stacks__next-greater/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 How long until warmer? (ch. The problem) | s01a, Arjun s01b | 0 | eight temperature columns (73 74 75 71 69 72 76 73) in front of the canteen; Arjun's question | 15 s |
| s02 A stack of waiting days | s02a | 0 | columns fold into the temps row and an answer row of zeros; the stack; the Stage's rules as chips | 18 s |
| s03 The first wait (ch. Push, compare, pop) | s03a | 1-4 | day 0 pushed, day 1 warmer: day 0 pops into its answer cell (1), day 1 pushed | 14 s |
| s04 Colder days pile up (ch. Fast-forward) | s04a, s04b, s04c (gap 2.5) | 5-17 | ▸▸ step counter; days 2-4 pile up; predict on frame 12 (Pop / Stay → Pop), answer; days 4 and 3 pop | 23 s |
| s05 The long wait (ch.) — SIGNATURE | s05a, s05b | 18-25 | 76 arrives: camera glides, day 5 then day 2 drop into their answer cells, green arc day 2 → day 6 "4 days"; days 6, 7 left with 0; answer row green; O(n) / O(n) | 21 s |
| s06 Your turn | s06a | 25 | dusk, end card, Stage · Next greater (monotonic stack) | 10 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: O(n) time / O(n) space from the lesson's worked example "Daily Temperatures" in content/topics/stacks.json (the same problem).
Words: 201.
Known issues: small index digits under the temps row touch the top of the answer tiles; Arjun's pill sits at the left frame edge in s02 at day "-1" (off-row start position) for about 2 s; the popped day-0 slab briefly crosses the "temps" label as it flies to its answer cell (s03, ~37 s).
