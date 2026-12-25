# stacks/push-pop (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:42, 102.4 s, no cue/camera warnings, lint 0), review rounds ✔ (r1-r3), draft render + motion check PASS, board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/stacks__push-pop-prompt.md`; inbox `inbox-gemini/stacks__push-pop/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Only the top (ch. The problem) | s01a, Tara s01b | 0 | canteen after lunch, Tara stacks clean plates; "on top" pill; her question | 15 s |
| s02 Push, pop, peek | s02a | 0 | the pile becomes the Stage's stack; the Stage's rules as chips (push / pop / peek) | 16 s |
| s03 Which comes off? (ch. Push, then pop) | s03a, s03b, s03c (gap 2.5) | 1-5 | push 3, push 7 at full pace; predict on frame 4 (what-pops: 7 / 3 → 7), answer, pop 7 | 24 s |
| s04 One pop too many (ch. Peek and underflow) | s04a | 6-11 | push 1, peek lifts the top, pops down to empty, the pop on empty reads nothing (underflow) | 18 s |
| s05 What came back (ch.) — SIGNATURE | s05a, Arjun s05b | 12 | glide round the empty pile; reads 7, 3, 1, 3, nothing drop as plates, found-green wave, red ring for nothing; O(1) per operation / O(n) | 20 s |
| s06 Your turn | s06a | 12 | dusk, end card, Stage · Push & pop | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: the lesson template (content/topics/stacks.json) gives space O(n) but **no time for push/pop as a whole run**; time is taken from the lesson overview ("Push, pop and peek each take O(1) time"), shown as O(1) per operation.
Words: 206.
Draft re-rendered 2026-12-16 from the current sources (102.5 s, lint 0, motion_check PASS).
Known issues: in s04 the "Empty stack" rule card touches the counter's edge (no text hidden); Tara's name pill is hidden in s01 (it clipped at the frame edge in the close shot).
