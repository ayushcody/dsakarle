# dynamic-programming/climb-stairs (short) · Stage track `stairs` "One dimension: stairs"

Status: storyboard ✔, scenes ✔, stand-in build ✔ (106.1 s (1:46), no cue/camera warnings, lint 0), snapshot review rounds ✔, draft render + motion_check PASS, board/phone/gray reviewed ✔. Waiting for Gemini voice.
Stand-in length: 106.1 s (1:46); 217 words; 10 clips (Tara s01b, Tara s05b).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/dynamic-programming__climb-stairs-prompt.md`; inbox `inbox-gemini/dynamic-programming__climb-stairs/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Ten stairs (ch. The problem) | s01a, Tara s01b | 0 | the fort stairs, Tara at the foot; card "10 stairs · 1 or 2 at a time" | 16.0 s |
| s02 The last move | s02a | 0-1 | last-move arcs from 9 and 8 to stair 10; the stairs flatten into the dp row; rules (init, base) land as named; dp[0] = dp[1] = 1 | 21.1 s |
| s03 Stair two (ch. Watch it run) | s03a | 2-3 | full pace: dp[2] coral, dp[1] and dp[0] amber with arcs (small step / big step), formula dp[2] = 1 + 1 = 2 | 19.7 s |
| s04 Faster (ch. Fast-forward) | s04a, s04b, s04c | 4-19 | ff 4-17 with step counter (>= 0.42 s a frame); predict on frame 18 "What goes in dp[10]?" held 2.5 s; answer 89 | 23.9 s |
| s05 Eighty-nine ways (ch. The answer) — SIGNATURE | s05a, Tara s05b | 20 | the row rises back into stairs, Tara climbs two at a time with a found-green wave, "89 ways" pill at the gate; cost card | 16.6 s |
| s06 Your turn | s06a | 20 | dusk, end card, Stage · One dimension: stairs | 7.7 s |

Truth: every value on screen comes from `data/trace.json` via `code/make_data.py` (scenes/data.js); the rig files (run.js, hudkit.js) live in this folder only; fort.js and tree.js are the DP lesson's, copied unchanged.
Cost: O(n) time · O(n) space from the lesson's worked example 'Climbing Stairs' (content/topics/dynamic-programming.json; space is the part before 'or O(1)'), asserted in make_data.py.
Known issues: In the gray board the amber (read) and coral (being filled) cells are only weakly separated; the arcs and the i pointer carry the meaning. 217 words (two over the ~215 target).

Review fix 2026-12-16: s03: the dp[2] formula sits right of the "small step" / "big step" pills while they are up, then glides to the centre as the camera pulls back; pills nudged off the i pointer and the frame edge. Narration unchanged. Draft re-rendered (106.1 s), no cue/camera warnings, lint 0, motion_check PASS, board re-checked.
