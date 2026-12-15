# recursion/fib-memo (short) · Stage track `memoization` "Memoization: never solve twice"

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:45, 104.9 s, no cue/camera warnings, lint 0), snapshot review rounds r1-r5 ✔, draft render (1:44.9) + motion_check PASS, board/phone/gray reviewed ✔. Waiting for Gemini voice.
Stand-in length: 104.9 s; 216 words; 10 clips (Tara s01b, Arjun s04b).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/recursion__fib-memo-prompt.md`; inbox `inbox-gemini/recursion__fib-memo/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Asked twice (ch. The problem) | s01a, Tara s01b | 0 | the toy stall; Tara and Arjun; card fib(5) = fib(4) + fib(3) from 0.2 s; pull-back as plain recursion's tree grows (15 calls, repeats error red, counter 'plain recursion 15') | 19.1 s |
| s02 A notebook of answers | s02a | 0 | down to the memo row, slots 0-5; the Stage's rules appear as named (Miss, Save, Memo hit) | 15.5 s |
| s03 Down to the base (ch. Watch it run) | s03a, s03b | 0-16 | full pace: fib(5)…fib(2) miss, fib(1)/fib(0) base, slot 2 = 1, slot 3 = 2; k pill on the slot asked; 'calls made' gauge; predict on frame 16 (in-memo) held 2.5 s | 25.9 s |
| s04 The memo hit (ch.) — SIGNATURE | s04a, Arjun s04b | 16-18 | answer 'Yes, it is saved'; frame 17 the hit: fib(2) found-green, camera eases in, the 2 calls plain recursion would make grow as red ghosts under it, fold into the box and slot 2 pulses green, '2 calls saved'; frame 18 fib(4) = 3 into slot 4 | 17.4 s |
| s05 Never solve twice (ch.) | s05a, s05b | 19-21 | second hit fib(3) (4 ghosts fold, '4 calls saved'); fib(5) = 5 into slot 5; green wave along slots 2-5; calls 9 / plain 15; cost card O(n) time · O(n) space | 19.1 s |
| s06 Your turn | s06a | 21 | dusk, end card, Stage · Memoization: never solve twice | 8.0 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). Node positions: each memo call sits where it is in plain recursion's fib(5) tree (built by real recursion in make_data.py, size asserted = the gauge's 'plain recursion: 15'); the ghosts are the plain calls under each hit, asserted equal to the trace's 'would make 2 / 4 more calls'.
Cost: no template runs this tracer; time O(n) and space O(n) come from the lesson's own worked example 'Fibonacci Number' (content/topics/recursion.json examples[0], approach 'one call per k', asserted in make_data.py).
Known issues: during the s04 hit close-up the root fib(5) sits near the top edge and Tara is out of frame (intended framing on the hit); the fib(2) hit's '=1' pill sits under the box where the red ghost rods grow for ~1 s; 216 words (one over the ~215 target); on the phone board the call-box labels (42 px) are small but legible; in gray the red ghosts read mainly through the '2 / 4 calls saved' pill.
