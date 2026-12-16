# binary-search/classic

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:40, no cue/camera warnings, lint 0), review rounds ✔ (r1–r3 stills), draft render ✔ (motion_check PASS, 2999 frames), board/phone/gray ✔ after the last visual fix.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/binary-search__classic-prompt.md`). 205 words, 9 clips.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Train twenty-three (ch. The problem) | s01a, Tara s01b | 0 | hill station platform, departures board 2 5 8 12 16 23 38 56 72; target 23; one by one 9 | 15 s |
| s02 Look in the middle | s02a | 0 | board numbers drop into the tile row (nums); lo/hi; the Stage's rules by name | 19 s |
| s03 First look (ch.) | s03a | 1-3 | mid 4 (16), too small, left half sinks, lo = 5, candidates 9 -> 4 | 18 s |
| s04 Too big (ch. Pause) | s04a, s04b (gap 2.5) | 4-6 | mid 6 (38); predict on frame 5 "nums[mid] = 38 is bigger than 23. Where can 23 still be?" held 2.5 s; answer Left half; hi = 5 | 17 s |
| s05 Three looks (ch. Found) — SIGNATURE | s05a, Arjun s05b | 7-9 | 23 found-green; board flips to FOUND 23; camera glides to eye level, square on; three coral hops 4 -> 6 -> 5 numbered 1 2 3; O(log n) / O(1); halving 3 vs one by one 6 | 23 s |
| s06 Your turn | s06a | 9 | end card, Stage · Find a value | 9 s |

Truth: every value from `data/trace.json` (the lesson's find trace) via `code/make_data.py` (scenes/data.js); time/space from the lesson template (its tracer matches).
Known: "twenty-three"/"thirty-eight" are hyphenated, so cues avoid them; check the real voice says 23, not 33.

Review fixes 2026-12-16: rebuilt from the current sources (only the storyboard's description of the s05 camera differed from the old build; narration and prompt identical). Name pills stay inside the frame (`pinIn` in bs.js). 100.0 s, lint 0, motion check PASS, board `keyframes/final`. Known: the s05 cost card partly covers the board's small 'FOUND' heading (the big 23 is clear).
