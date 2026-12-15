# recursion/subsets (short) · Stage track `subsets` "Subsets: all of them"

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:41, 101.4 s, no cue/camera warnings, lint 0), review rounds ✔ (r1-r5 stills), draft render ✔ (1:41.5) + motion_check RESULT PASS + board/phone/gray ✔ (keyframes/board).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/recursion__subsets-prompt.md`; inbox `inbox-gemini/recursion__subsets/`).
Words: 206; 10 clips; character lines: Tara s01b (7 words), Arjun s04b (9 words).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Any group at all (ch. The problem) | s01a, Tara s01b | 0 | Arjun's toy stall at the fair: three dolls with the trace's nums 1 2 3 as badges, each ringed coral as named; "How many groups can Tara make?"; the hedge maze behind | 16 s |
| s02 Take it or skip it | s02a | 0 | bird's-eye over the maze: fork rows 1 / 2 / 3, "take 1" left, "skip 1" right, Tara at the gate, path [ ]; the Stage's rules appear as named: choose, explore, unchoose | 15 s |
| s03 The first group (ch. Watch it run) | s03a, s03b | 1-7 | full pace: take 1, explore, take 2, explore, take 3, explore; the string follows; base case: copy [1,2,3] saved, counter 1 / 8. Predict on frame 7 (what-unchoose-does: "What does unchoose do to the path?" with the trace's 3 options) | 16 s |
| s04 One step back (ch. Backtrack) | s04a (gap 2.5), Arjun s04b | 8-12 | answer: "Remove 3 (the last choice)", path [1, 2]; string winds back one fork; skip 3, save [1,2]; unchoose 2, skip it; Arjun at the gate | 18 s |
| s05 All eight (ch. All eight groups) — SIGNATURE | s05a, s05b | 13-37 | fast-forward with "▸▸ step N of 37" (0.38-0.43 s per frame); a group saved at every dead end, 8 / 8. Frame 37: the camera glides down to a low angle while the 8 groups rise out of the dead ends as a found-green wall; 2 → 4 → 8 groups; O(n · 2ⁿ) time · O(n) extra space | 27 s |
| s06 Your turn | s06a | 37 | golden hour over the wall; end card, Stage · Subsets: all of them | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js): the maze fork of each frame is the active call's label "i=k [path]" (asserted against the path), the gauge, the saved groups, anchors, the predict's own question and options, the result. The doubling 2 → 4 → 8 is 2^d for d = 1..len(nums).
Cost: from the Recursion lesson template, whose tracer is this one (recursion/subsets): `template.time` O(n · 2ⁿ), `template.space` "O(n) extra" (asserted in make_data.py).
Known issues: the fast-forward runs 0.38-0.43 s per frame on the stand-in (cued in two runs from "The same rhythm" and "at every fork"); re-check on the real voice. Tara stands large in the foreground of the low signature angle (she is at the gate after frame 37).
