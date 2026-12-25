# searching/rotated-search

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:43, no cue/camera warnings, lint 0), review rounds ✔ (r1–r3 stills), draft render ✔ (motion_check PASS, 3080 frames), board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/searching__rotated-search-prompt.md`). 212 words, 9 clips.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Book two (ch. The problem) | s01a, Tara s01b | 0 | Grandma's courtyard, her shelf 6 7 8 1 2 3 4 5; target 2; coral seam where the order wraps | 17 s |
| s02 One half is in order | s02a | 0 | books fade, tiles rise (nums); lo/hi; the Stage's rules by name | 17 s |
| s03 Round one (ch.) | s03a | 1-5 | mid 3 (1); right half amber "sorted"; 2 fits; lo = 4, candidates 8 -> 4 | 18 s |
| s04 Which half now? (ch. Pause) | s04a, s04b (gap 2.5) | 6-10 | mid 5 (3); left half amber; predict on frame 8 "Which half do we keep?" held 2.5 s; answer Left half; hi = 4 | 23 s |
| s05 Found it (ch. Found) — SIGNATURE | s05a, Arjun s05b | 11-13 | 2 found-green; the tiles lift into a ring in sorted order 1..8, 2 green, coral "the cut" seam where 8 meets 1; O(log n) / O(1) | 18 s |
| s06 Your turn | s06a | 13 | end card, Stage · Search a rotated array | 9 s |

Truth: every value from `data/trace.json` (the lesson's search trace) via `code/make_data.py`; ring order = each value's rank in the preset; time/space from the lesson template (its tracer matches).
Known: STAND-IN LENGTH 1:43 (≤ 1:48). The world is the Searching film's courtyard + bookshelf from home.js (unchanged copy).
