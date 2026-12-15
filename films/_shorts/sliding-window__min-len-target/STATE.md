# sliding-window/min-len-target (short) · Stage track "Variable size" (id variable, tracer min-len-target)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:42, 101.9 s, no cue/camera warnings or notes, lint 0), snapshot review rounds ✔ (r1 + fixes), draft render + motion check PASS (two rounds), board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/sliding-window__min-len-target-prompt.md`; inbox `inbox-gemini/sliding-window__min-len-target/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Seven or more (ch. The problem) | s01a, Tara s01b | 0 | cut-away carriage; trees 2 3 1 2 4 3 slide past the window; "the shortest stretch with sum ≥ 7?" | 16 s |
| s02 Stretch, then squeeze | s02a | 0 | morph to tiles; Tara · left, Arjun · right; the Stage's 5 rules (init, expand, check, record, shrink) | 21 s |
| s03 Stretch (ch. Watch it run) | s03a | 1-6 | +2, +3, +1, each check below 7 (sum 2, 5, 6) | 10 s |
| s04 Big enough (ch. Pause) | s04a, s04b (gap 2.5) | 7-10 | +2 → 8; predict on frame 7 (expand-or-shrink), held; answer "Shrink from the left": check, record length 4, −2 → 6 | 18 s |
| s05 Two numbers (ch. The shortest) — SIGNATURE | s05a, Arjun s05b | 11-28 | ▸▸ frames 11-27 (shortest length 4 → 3 on "three", → 2 on "two"); done (28); camera glides low from the right while the record windows (frames 9, 17, 25) rise as a narrowing staircase, the last green on 4 3; "shortest: 4 + 3 = 7 · length 2"; time O(n) · space O(1) | 28 s |
| s06 Your turn | s06a | 28 | end card at dusk, Stage · Variable size | 8 s |

Truth: every value from `data/trace.json` (from `films/_lessons/sliding-window/data/min-len-target/`) via `code/make_data.py`; the "= 7" in the result is the window sum of the last record frame (25).
**Cost source:** the lesson template runs max-sum-k, not this tracer, so time/space come from the lesson's own example 'Minimum Size Subarray Sum' (`examples[].tracer` = sliding-window/min-len-target): O(n) time, O(1) space.
209 words, 2 character lines. Predict: frame 7, tag expand-or-shrink.
Known: the fast-forward cues f18-f24 are spread 0.43 s apart from "They keep" (and f26/f27 at +0.35/+0.7 s after "drops to two"); re-check against the real voice. The staircase frames carry no labels (kept to 3 text elements).
