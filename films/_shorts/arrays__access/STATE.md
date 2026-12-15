# arrays/access (short, Arrays lesson)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:51, 229 words, no cue/camera warnings, lint 0), review rounds ✔ (snapshot stills `../arrays__access.stand-in/keyframes/r1*`, draft boards `keyframes/r2`-`r4`), draft render ✔, motion check: PASS.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/arrays__access-prompt.md`; inbox `inbox-gemini/arrays__access/`). Stage track: `access`.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Locker three (ch. The problem) | s01a, Tara s01b | 0-0 | Morning corridor, plates 0..9 on the lockers; Tara at the door with her slip 'locker 3'; locker 3 glows coral; on Tara's line lockers 0, 1, 2 tick by in pale coral as if counted. | 17 s |
| s02 Start and size | s02a | 0-0 | Lockers 0-4 become the Stage's array nums 7 3 9 4 1 with indexes 0-4; address 1000 over box 0 and a '4 bytes' pill (the init rule card); then the three rule chips (check, address, read) in the Stage's words. | 23 s |
| s03 Check, then jump (ch. Check and jump) | s03a, s03b, s03c | 1-2 | Close on the row; the coral i marker lands on index 3; check card '3 is between 0 and 4'; predict card on frame 1 (1003 / 1012 / 1016), held 2.5 s; answer 1012, the formula 1000 + 3 x 4 = 1012 at the bottom and 1012 over box 3. | 31 s |
| s04 Read the box (ch. Read) | s04a | 3-3 | The box at 1012 lifts and turns found-green: it holds 4; value counter 4; 'nums[3] = 4' at the bottom. | 11 s |
| s05 One jump (ch. One jump, any box) — SIGNATURE | s05a, Tara s05b | 3-3 | SIGNATURE: back in the corridor, Tara leaps from the door in one arc to locker 3, its door swings open in coral light; lockers 0-2 untouched ('counted: 0'); cost card O(1) time, O(1) space. | 21 s |
| s06 Your turn | s06a | 3-3 | End card over the corridor: 'Step through it yourself', Stage · Access. | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); time/space from the lesson template (`content/topics/arrays.json` → template and its notes).
World: `scenes/world.js` copied from the Arrays lesson film; `scenes/arr.js` is the shared array rig (identical in all four arrays__* shorts).
Known: access/search space O(1) is derived from the trace's scalar variables (the lesson template gives only time); in s01 around 12 s Tara's name pill touches the bottom frame edge; length 1:51 on stand-in, so a slower real voice could push it toward 120 s.
