# binary-search/first-true

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:40, no cue/camera warnings, lint 0), review rounds ✔ (r1–r5 stills), draft render ✔ (motion_check PASS, 3010 frames), board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/binary-search__first-true-prompt.md`). 206 words, 9 clips.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Five or later (ch. The problem) | s01a, Tara s01b | 0 | departures by hour 1 3 5 5 5 8 12 15 20; target 5; trains at 5: 3 | 18 s |
| s02 Keep or skip | s02a | 0 | tiles (nums); hi on "one past the end"; the Stage's rules init/mid/keep/skip | 18 s |
| s03 Keep it (ch. First look) | s03a | 1-3 | mid 4 (5), 5 ≥ 5, keep: hi = mid = 4, cells 9 -> 4 | 14 s |
| s04 Could it be mid? (ch. Pause) | s04a, s04b (gap 2.5) | 4-6 | mid 2 (5); predict on frame 5 "nums[mid] = 5 is at least 5. Could mid itself be the answer?" held 2.5 s; answer Yes, keep it; hi = 2 | 18 s |
| s05 The boundary (ch.) — SIGNATURE | s05a, Arjun s05b | 7-10 | mid 1 (3) too small, lo = 2 = hi; camera pushes into the gap between index 1 and 2; no/yes pills ripple over the tiles; a found-green gate rises in the gap; first ≥ 5 at index 2; O(log n) / O(1) | 22 s |
| s06 Your turn | s06a | 10 | end card, Stage · First position ≥ target | 10 s |

Truth: every value from `data/trace.json` (the lesson's boundary trace) via `code/make_data.py`; time/space from the lesson's worked example **Search Insert Position** (it runs this tracer; the template's cost is for the plain find).
Known: none open.
