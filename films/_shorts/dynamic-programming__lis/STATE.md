# dynamic-programming/lis (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (105.8 s, no cue/camera warnings or notes, lint 0), review rounds r1-r3 ✔, draft render (1:46) + motion_check PASS (3175 frames), board/phone/gray ✔. Waiting for Gemini voice.
Stand-in length: 105.8 s (1:46); 216 words; 11 clips. Track: `lis` "LIS: the longest climb".
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/dynamic-programming__lis-prompt.md`).
World: the Dynamic Programming film's hill fort (`scenes/fort.js`, `tree.js` copied unchanged); the short's own rig is `scenes/climb.js` (six sandstone pillars as tall as the numbers, a dp tile in front of each, i / j pointer pills, skip crosses, extend arcs), `cards.js`.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Six stones (ch. The problem) | s01a, Tara s01b | 0 | six pillars by the wall, 10 9 2 5 3 7 lit as read; "left to right · only ever up · skip any"; Tara asks | 17 s |
| s02 One number per stone | s02a | 0 | the dp tiles slide out and show 1; the Stage's 3 rules (init / extend / skip) | 20 s |
| s03 One stone (ch. One stone) | s03a, s03b | 1-11 | brisk: 9 looks at 10 and skips, 2 looks at 10 and 9 and skips; then stone 5 at full pace, one look per phrase (10 ✗, 9 ✗, 2 smaller), camera closer; predict on frame 11 | 20 s |
| s04 Fast-forward (ch.) | s04a (gap 2.5), s04b | 12-30 | answer "Yes": amber arc 2 → 5, max(1, 1 + 1) = 2; ▸▸ fast-forward 13-30 with step counter: 3 extends 2, 7 extends 2 then 5 (dp 3) | 19 s |
| s05 The longest climb (ch.) — SIGNATURE | s05a, Tara s05b, s05c | 31-34 | walk-back lights 7, 3, 2 green; camera drops low front-left and Tara hops the climb itself: onto 2, over 5 onto 3, up onto 7, each pillar glowing as she lands, camera rising with her; cost card | 23 s |
| s06 Your turn | s06a | 34 | dusk, Tara on top of 7, end card, Stage · LIS: the longest climb | 8 s |

Predict: frame 11 (`can-extend`): "Can a[3] = 5 extend the run ending at j = 2 (a[2] = 2)?" → "Yes", held 2.5 s.
Truth: every value from `data/trace.json` via `code/make_data.py`; the "looks back" counter is the count of the trace's 'check' frames; the climb Tara takes is the trace's own walk-back (vars.seq = 2, 3, 7).
Cost: the lesson template runs unique-paths, not LIS, and the lesson gives no LIS big-O. Taken from the template's own rule (notes: "Time is the number of states times the work per state"): n states, each looking back at every earlier number, so time O(n²); the dp row is space O(n). The growth on the cost card is counted for real in `code/examples.py`: 15 looks for 6 stones (asserted equal to the trace's 15 'check' frames), 4,950 for 100.
Known issues: 216 words (one over the ~215 aim). The fast-forward runs about 0.45 s per frame on the stand-in.

Review fix 2026-12-16: NEAR camera (s03 end, s04 start) framed wider and lower so the rule / predict cards clear the 10 and 9 stones and the j pill clears the title; "not smaller" pill moved off the neighbour's number. The push-in is now slight. Narration unchanged. Draft re-rendered (105.8 s), no cue/camera warnings, lint 0, motion_check PASS, board re-checked.
