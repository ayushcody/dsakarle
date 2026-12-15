# arrays/linear-search (short, Arrays lesson)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:40, 202 words, no cue/camera warnings, lint 0), review rounds ✔ (snapshot stills `../arrays__linear-search.stand-in/keyframes/r1*`, draft boards `keyframes/r2`-`r4`), draft render ✔, motion check: PASS.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/arrays__linear-search-prompt.md`; inbox `inbox-gemini/arrays__linear-search/`). Stage track: `search`.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Where's the four? (ch. The problem) | s01a, Tara s01b | 0-0 | Corridor; lockers 0-4; Tara in front with a card 'find 4'; she looks along the row of closed doors. | 17 s |
| s02 Look, then compare | s02a | 0-0 | Lockers become the Stage's row 7 3 9 4 1 with 'target 4'; Tara hops onto box 0 as i; the three rule chips (next, compare, done) in the Stage's words as they are named. | 21 s |
| s03 First look (ch. First look) | s03a | 0-1 | Box 0 in focus (coral) under Tara; compare: 7 vs 4, amber, 'not 4'; slots checked 1 / 5. | 12 s |
| s04 Keep looking (ch. Fast-forward) | s04a, s04b, s04c | 2-7 | Fast-forward with the step counter: Tara hops to 1 (3, not 4), to 2 (9, not 4), to 3; predict card on frame 6 (stop or keep looking?), held 2.5 s; answer: stop, it's 4 (found green). | 19 s |
| s05 Found (ch. The result) — SIGNATURE | s05a, Tara s05b | 8-8 | SIGNATURE: low glide round the far end; a coral scan beam sweeps 0 -> 3 and stops on the found-green 4 under Tara; the last box untouched; 'index 3' result; cost card O(n) time, O(1) space. | 23 s |
| s06 Your turn | s06a | 8-8 | End card over the corridor: 'Step through it yourself', Stage · Search. | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); time/space from the lesson template (`content/topics/arrays.json` → template and its notes).
World: `scenes/world.js` copied from the Arrays lesson film; `scenes/arr.js` is the shared array rig (identical in all four arrays__* shorts).
Known: Space O(1) derived from scalar trace variables; predict option chips render in mono.
