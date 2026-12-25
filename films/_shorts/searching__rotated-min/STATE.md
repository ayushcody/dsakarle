# searching/rotated-min

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:38, no cue/camera warnings, lint 0), review rounds ✔ (r1–r3 stills), draft render ✔ (motion_check PASS, 2929 frames), board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/searching__rotated-min-prompt.md`). 199 words, 9 clips.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 The smallest book (ch. The problem) | s01a, Arjun s01b | 0 | Grandma's shelf 4 5 6 7 0 1 2, numbers pop as read; "smallest ?" | 15 s |
| s02 Look at the end | s02a | 0 | tiles rise (nums); lo/hi; the Stage's rules compare / go-right / go-left; nums[hi] 2 | 20 s |
| s03 Round one (ch.) | s03a | 1-3 | mid 3 (7) vs last cell 2 ring coral; lo = 4, candidates 7 -> 3 | 16 s |
| s04 Which side? (ch. Pause) | s04a, s04b (gap 2.5) | 4-6 | mid 5 (1); predict on frame 4 "Where is the minimum?" held 2.5 s; answer At mid or to its left; hi = 5 | 18 s |
| s05 After the drop (ch. The minimum) — SIGNATURE | s05a, Tara s05b | 7-10 | hi meets lo on 4, 0 found-green; tiles climb onto columns as tall as their values: staircase 4 5 6 7, a coral "the drop" cliff, then 0 1 2; O(log n) / O(1) | 20 s |
| s06 Your turn | s06a | 10 | end card, Stage · Find the minimum | 9 s |

Truth: every value from `data/trace.json` (the lesson's min trace) via `code/make_data.py`; column heights ∝ the preset's values; time/space from the lesson's worked example **Find Minimum in Rotated Sorted Array** (it runs this tracer).
Known: the counter labels the compare cell "nums[hi]" (its value changes as hi moves), matching "nums of hi" in s02.
