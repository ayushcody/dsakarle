# dynamic-programming/coin-change (short) · Stage track `coins` "Best of many: coin change"

Status: storyboard ✔, scenes ✔, stand-in build ✔ (106.0 s (1:46), no cue/camera warnings, lint 0), snapshot review rounds ✔, draft render + motion_check PASS, board/phone/gray reviewed ✔. Waiting for Gemini voice.
Stand-in length: 106.0 s (1:46); 214 words; 11 clips (Tara s01b, Tara s05b).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/dynamic-programming__coin-change-prompt.md`; inbox `inbox-gemini/dynamic-programming__coin-change/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Six at the gate (ch. The problem) | s01a, Tara s01b | 0 | the fort gate and its toll box "6"; coins 1, 3, 4; on Tara’s line biggest-first (4, 1, 1, run for real) flies to the box | 15.5 s |
| s02 A cell for every amount | s02a | 0-1 | a row of 7 sandstone blocks (amount 0-6), all ∞; rules (init, base) land as named; dp[0] = 0 | 13.4 s |
| s03 Amount three (ch. Watch it run) | s03a, s03b | 2-12 | amounts 1-2 brisk; amount 3 at full pace: coin 1 reads dp[2] (+1 = 3), coin 3 reads dp[0] (+1 = 1), keep the smaller, coin 4 too big: stop; arcs + formula | 24.5 s |
| s04 Which coin? (ch. Fast-forward) | s04a, s04b, s04c | 13-30 | ff 13-23 with step counter; predict on frame 24 "Make 6: which coin goes last?" (options 1, 3, 4) held 2.5 s; answer coin 3, frames 25-30 | 26.8 s |
| s05 Two coins (ch. The answer) — SIGNATURE | s05a, Tara s05b | 31 | coral trail hops 6 → 3 → 0, two 3-coins fly into the toll box, greedy’s 4, 1, 1 dim; "3 + 3 = 2 coins · biggest first: 3"; cost card | 16.2 s |
| s06 Your turn | s06a | 31 | dusk, end card, Stage · Best of many: coin change | 8.5 s |

Truth: every value on screen comes from `data/trace.json` via `code/make_data.py` (scenes/data.js); the rig files (run.js, hudkit.js) live in this folder only; fort.js and tree.js are the DP lesson's, copied unchanged.
Cost: O(amount · number of coins) time · O(amount) space from the lesson's worked example 'Coin Change' (content/topics/dynamic-programming.json), asserted in make_data.py.
Known issues: The cost card is long ('O(amount · number of coins)') but fits; in s05 the row is seen at an angle, so the leftmost block and its 'dp' label sit at the frame edge. In the gray board amber (read) vs coral (being filled) blocks separate weakly; the arcs, coin tokens and formula carry the meaning. The predict answer card fades out over the rule card for ~0.3 s at the s04 hand-off.
