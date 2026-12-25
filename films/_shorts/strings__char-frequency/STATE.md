# strings/char-frequency (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:48, no cue/camera warnings, lint 0), review rounds ✔, draft render + motion check PASS, board/phone ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/strings__char-frequency-prompt.md`; inbox `inbox-gemini/strings__char-frequency/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Same letters? (ch. The problem) | s01a, Tara s01b | 0 | notice board 'Round two · Same letters?', 'anagram → nagaram' | 16 s |
| s02 Count, then spend | s02a | 0-1 | the words drop onto two shelves (s back, t middle); five trays = buckets 0-4; Stage rules on the rule card | 22 s |
| s03 Counting (ch.) | s03a | 2-6 | Tara's hand walks s; each letter arcs into tray code % 5, count pill ticks up; card shows 97 % 5 = 2 etc.; fast-forward | 15 s |
| s04 Spending (ch.) | s04a, s04b (gap 2.5), s04c | 7-22 | predict on frame 7 (which-bucket, 'm' code 109), answer 'Bucket 4' (chains after r); Arjun's hand walks t, counts drop to 0, fast-forward | 26 s |
| s05 All spent (ch.) — SIGNATURE | s05a, Arjun s05b | 23 | camera cranes up from five trays at 0 while a found-green wave runs through both words; anagram? true; O(n) time · O(k) space | 20 s |
| s06 Your turn | s06a | 23 | dusk, end card, Stage · Anagram | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); time/space from the lesson template.
Trimmed 2026-12-12 to 220 words (from 240) so the stand-in is 1:48 (107.7 s). Known: single-letter names (a, n, g, r, m, s, t) are the voice risk, listed in the prompt. Bucket labels are 56 px at full frame (~45 px on screen at the widest shot).

Review fixes 2026-12-16: the letter/bucket/count card is narrower (the sum '97 % 5 =' at 48 px, the bucket number still 76 px) and the s03/s04 camera sits the picture lower, so 'anagram', the rule and the predict card are all clear; step counter lowered to match. Narration unchanged. 107.7 s, lint 0, motion check PASS, board `keyframes/final`.
