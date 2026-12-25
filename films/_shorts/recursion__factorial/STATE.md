# recursion/factorial (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:43, 102.7 s; draft MP4 102.7 s, no cue/camera warnings or notes, lint 0), review rounds r1-r5 ✔, draft render + motion_check PASS, board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/recursion__factorial-prompt.md`; inbox `inbox-gemini/recursion__factorial/`).
Stage track: `factorial` "Factorial: the call stack" (preset "Classic: fact(4)", 12 frames, result 24). 214 words, 9 clips.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Ask a smaller call (ch. The problem) | s01a, Tara s01b | 0 | fair stall, painted dolls close-up, pull back to Tara and Arjun; card fact(4) = 4 × 3 × 2 × 1 turns into fact(4) = 4 × fact(3) | 15.5 s |
| s02 Check, call, combine | s02a | 0 | the site's picture: call tree left, call-stack crate right; the Stage's 4 rules (anchors) as named; fact(4)'s note drops in | 19.3 s |
| s03 Down the stack (ch. Going down) | s03a, s03b | 0-8 | full pace: calls fact(4)..fact(1), notes pile to depth 4, checks, base case returns 1 and its note tears off; predict on frame 8 (`returns`: "fact(1) just gave 1 back to fact(2). What does fact(2) return?"), held 2.5 s | 29.6 s |
| s04 Climbing back (ch.) — SIGNATURE | s04a (gap 2.5), Arjun s04b | 9-11 | answer: fact(2) returns 2 × 1 = 2; 6; 24. Each note tears off and a found-green answer chip drops onto the note below (1 → 2 → 6 → 24) while the camera glides low beside the pile; the last note goes green, 24 lands on the empty crate; fact(4) = 24 | 17.0 s |
| s05 n calls, n deep (ch. The cost) | s05a | 11 | tree all returned with values; "4 calls · 4 notes deep"; growth picture: note piles 1, 2, 3, 4 tall for fact(1)..fact(4); O(n) time · O(n) stack space | 12.2 s |
| s06 Your turn | s06a | 11 | dusk, end card, Stage · Factorial: the call stack | 9.1 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js): call labels/status/results, stack, depth (the trace's gauge), anchors, predict.
Cost: the lesson template's tracer is recursion/subsets, so the cost comes from the lesson's own text: conceptQuiz[4].explanation "fact(n) makes n calls" → O(n) time; space O(n): the stack is n deep (trace gauge reaches 4 = n; template.notes[1] "call stack ... at most n deep: O(n)"). Both asserted in make_data.py.
Known issues: Tara steps out during the run (s03-s05) to keep the picture clear; at the low signature angle the "= 24" value pill sits under the fading rule card for about a second; re-check chip-drop timing on the real voice (fposAt 1.1 s per frame in s04).
