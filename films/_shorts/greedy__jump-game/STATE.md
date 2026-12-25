# greedy/jump-game

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check, board reviewed after the last visual fix. Waiting for Gemini voice.
Stand-in length: 104.8 s (1:45); 212 words; 10 clips. Stage track: `jump` "Jump game: how far can you reach?" (preset "Stuck behind the zero": 3 2 1 0 4; trace 11 frames).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/greedy__jump-game-prompt.md`; inbox `inbox-gemini/greedy__jump-game/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Five stones to the gate (ch. The problem) | s01a, Arjun s01b | 0 | Golden afternoon in the fort's courtyard: five stepping stones carved 3 2 1 0 4; the camera tracks along them to Arjun at stone 0; "reach the last stone?". | 18.0 s |
| s02 Keep one number | s02a | 0 | Arjun hops onto stone 0; index pills land; the Stage's amber reach window sits on index 0; one growing rules card in the Stage's words (the question with its Yes / No answers under it); reach card. | 18.4 s |
| s03 Stretch the reach (ch. Watch it run) | s03a, s03b | 0-4 | Full pace: reach 0; 0 ≤ 0; 0 + 3 = 3, the window stretches to 3; Arjun hops to index 1, 1 ≤ 3; 1 + 2 = 3, no better. Rule card, reach / i card. | 17.8 s |
| s04 Your call (ch. Predict) | s04a, s04b | 5-10 | Indices 2 and 3 change nothing; predict on frame 8 ("reach 3, next index 4: can we stand there?"), held 2.5 s; answer "No, we are stuck · 4 > 3", stone 4 red; return false. | 23.6 s |
| s05 Every jump lands short (ch. The answer) — SIGNATURE | s05a, Tara s05b | 10 | Side-on at stone height: every jump the first four stones allow is drawn as a glowing amber arc one by one (0 → 3, 1 → 3, 2 → 3, then "3 + 0 = 3"), each labelled with its sum: all land on stone 3; the gap 3 → 4 lights red "4 > 3"; "false · reach stops at 3"; cost card; Tara's line. | 16.8 s |
| s06 Your turn | s06a | 10 | End card over the stones and arcs: Stage · Jump game: how far can you reach? | 10.3 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: O(n) time, O(1) space from the lesson's worked example "Jump Game" (`content/topics/greedy.json` examples, tracer greedy/jump-game).
Known: in s05 Tara stands in front of the row between stones 0 and 1 for her line. Stone 3's jump of 0 is shown as its label "3 + 0 = 3", not as an arc.
Review fix 2026-12-16: the s02/label fixes above; rebuilt (no cue/camera warnings), lint 0 errors, fresh draft, motion_check PASS, new board reviewed. Narration unchanged.
