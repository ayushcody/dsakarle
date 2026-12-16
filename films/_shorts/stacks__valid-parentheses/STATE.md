# stacks/valid-parentheses (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:41, 100.9 s, no cue/camera warnings, lint 0), review rounds ✔ (r1-r3), draft render + motion check PASS, board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/stacks__valid-parentheses-prompt.md`; inbox `inbox-gemini/stacks__valid-parentheses/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Every bracket closed (ch. The problem) | s01a, Tara s01b | 0 | Tara at the canteen laptop, the string `{[()]}()` types itself; her question | 17 s |
| s02 Openers wait | s02a | 0 | the characters fly down into a row; the empty stack; the Stage's rules as chips (opener / closer) | 16 s |
| s03 The first closer (ch. Openers, then a closer) | s03a, s03b, s03c (gap 2.5) | 1-5 | push { [ ( at full pace; predict on frame 3 (push-or-pop: Pop / Push → Pop), answer, ( pops | 25 s |
| s04 Faster (ch. Fast-forward) | s04a | 6-12 | ▸▸ step counter; ] and } pop their openers, ( pushed and popped | 15 s |
| s05 Empty means valid (ch.) — SIGNATURE | s05a, Arjun s05b | 13 | glide up as green arcs join each matched pair in match order, found-green wave, empty pile glows, answer true; O(n) / O(n) | 20 s |
| s06 Your turn | s06a | 13 | dusk, end card, Stage · Matching brackets | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); time/space O(n) / O(n) from the lesson template (content/topics/stacks.json).
Words: 202.
Draft re-rendered 2026-12-16 from the current sources (100.9 s, lint 0, motion_check PASS). Fixed: camera pulled back, Tara moved right and the counter raised, so the "top" tag no longer covers Tara and Arjun's pill is whole in s02.
Known issues: in s05 the counter covers the top of the empty stack's right wall.
