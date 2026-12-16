# arrays/insert (short, Arrays lesson)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:47, 107.1 s, 219 words, no cue/camera warnings, lint 0), review rounds ✔ (snapshot stills `../arrays__insert.stand-in/keyframes/r1*`, draft boards `keyframes/r2`-`r4`), draft render ✔, motion check: PASS.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/arrays__insert-prompt.md`; inbox `inbox-gemini/arrays__insert/`). Stage track: `insert`.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Room for eight (ch. The problem) | s01a, Arjun s01b | 0-0 | Corridor; lockers 0-6, the first five full; Arjun walks in from the right holding up an 8; 'Slots in use 5 / 7'; locker 2's plate lights coral on his line. | 17 s |
| s02 Make a gap | s02a | 0-0 | Lockers become the Stage's row: 7 3 9 4 1 and two free slots, i on index 2; the three rule chips (room, shift, write) in the Stage's words as they are named. | 21 s |
| s03 Last number first (ch. Make the gap) | s03a, s03b, s03c | 1-2 | j lands on slot 5; the 1 hops from index 4 to 5 (changed yellow); predict card on frame 1 (which number moves into slot 4?), held 2.5 s; answer: the 4 hops from index 3. | 27 s |
| s04 Write it in (ch. Fast-forward) | s04a | 3-4 | Fast-forward with the step counter: the 9 hops from 2 to 3; the gap reaches index 2; Arjun's 8 arcs into it. | 12 s |
| s05 Three moved (ch. The result) — SIGNATURE | s05a, Tara s05b | 5-5 | SIGNATURE: low glide along the row from the far end; found-green wave from the 8 through 9, 4, 1; 'numbers moved 3'; 7 3 8 9 4 1; cost card O(n) time, O(1) space. | 23 s |
| s06 Your turn | s06a | 5-5 | End card over the corridor: 'Step through it yourself', Stage · Insert. | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); time/space from the lesson template (`content/topics/arrays.json` → template and its notes).
World: `scenes/world.js` copied from the Arrays lesson film; `scenes/arr.js` is the shared array rig (access and insert add `pinIn`, which keeps name pills inside the frame; delete and linear-search have the older copy).
Known: The trace scene draws 6 cells with capacity 1, but the trace's own text and gauge say 7 slots; the film draws 7 (gauge max). Some Stage rule anchors are longer than 8 words but kept verbatim.

Review fixes 2026-12-16: narration trimmed by 6 words (s02a, s03b, s05b), prompt regenerated; the green wedge on the end card was a courtyard tree in front of the camera (trees off in s06); name pills stay in frame and Arjun's is hidden during the s05 glide; the s03 predict card clears the 'Slots in use' card. Lint 0, motion check PASS, board `keyframes/final`.
