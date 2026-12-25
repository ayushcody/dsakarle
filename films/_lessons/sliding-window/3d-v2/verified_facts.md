# Sliding Window (v2, "The Train Window"): verified facts

Every number on screen comes from `../data/<track>/trace.json` or `code/examples.py` (asserts) → `code/examples.json` → `scenes/data.js`.
Run `python3 code/examples.py` to re-check all of them.

| Claim (beat) | Source | Check |
|---|---|---|
| 24 hourly numbers start 4, 7, 3, 9, 12, 8, 5 (s01a, s10b) | `hook.paragraphs[0]` | hours 0-6 copied; **hours 7-23 are illustrative**, chosen for the film (lunch and dinner rush) and only shown, never claimed as real data |
| 22 stretches of 3, 66 additions (s01c) | `hook.paragraphs[0]` | `brute_k(HOURS, 3)` → 66 (3 additions per stretch into a running total from 0, as the site counts) |
| hours 3-5 and 4-6 share two hours (s01c) | `hook.paragraphs[1]` | by definition |
| array: boxes side by side, index from 0; two pointers on one array (s02a) | curriculum `prereqs` (arrays, two-pointers); series-plan films 1 and 8 | callbacks only |
| tree totals 35 → 34 → 27 → 24 (s03c) | examples.py `sigSums` on hours 8-14 | asserted |
| click: "Never recompute the window…" (s03c) | `mentalModel.click` | quoted on screen |
| nums 2 1 5 1 3 2, window over 1-3, left 1, right 3, callouts (s04a) | `shape.scene`, `shape.callouts` | exact words on screen |
| fixed run: 2, 3, 8 → best 8; 9 → drop 2 → 7; 10 → drop 1 → 9 (new best); 11 → drop 5 → 6; best 9 on 5 1 3 (s05) | `data/fixed/trace.json` frames 0-14 | `FR` copied from the trace |
| predict prompt and options (s05b) | trace frame 4 `predict` | copied |
| slow 66 vs window 45; hours 15-17 = 57 (s06a) | examples.py | asserted (45 = 3 + 2 × 21) |
| k = 12: 156 vs 36 (s06c) | examples.py | asserted (13 × 12; 12 + 2 × 12) |
| brute force about n × k, window O(n); "3 hours or 3,000" (s06c) | `hook.aha`, `template.time`, `template.notes[0]`; pilot research.md (GeeksforGeeks, freeCodeCamp, Naukri) | |
| variable: shortest ≥ 7 is 4, 3 (length 2) (s07a) | `data/variable/trace.json` (result 2, last frames) | `VFR` copied |
| no repeats: "abcabcbb" → "abc", 3 (s07a) | `data/no-repeats/trace.json` (result 3, done window 0-2) | `NFR` copied |
| trap 1: shrink at size ≥ k → never 3, no best (s08a) | `template.pseudocode` ("more than k") | `max_sum_k(..., "atleast")` → None |
| trap 2: if instead of while → 4 not 2 (s08b) | `template.notes[1]` | `min_len(..., "if")` → 4 |
| trap 3: −1 4 3, target 7: window reaches 6, never shrinks; 4 + 3 = 7 exists (s08c) | `recognise.notWhen[2]`, `recognise.quiz[2]` | `min_len` → 0, brute → 2 |
| use-when keywords and examples; not this: two pointers, prefix sums (s09a) | `recognise.useWhen`, `examples[].title`, `recognise.quiz[1]`, `quiz[2]` | |
| each number enters once, leaves at most once → O(n) (s10a) | `template.notes[0]` | |
| self-test 4 7 3 9 12 8 5 → 14 19 24 29 25, best 29 (hours 3-5) (s10d) | examples.py `testSums` | asserted |

## Corrections made while writing
- The first draft of the recap said each number "leaves once"; the template says *at most once* (the last window never leaves). Fixed in s10a and on screen.
- The series plan lists `new-best` predictions for the variable track; its trace only has `expand-or-shrink`. The film's only predict pause is on the fixed track (frame 4).
- The hook's "66 additions" counts 3 additions per stretch (adding into a total that starts at 0); `examples.py` counts the same way so 66 and 45 are like for like.
- The series plan's trap "shrinking a fixed window" is shown as the off-by-one at the edge (shrinking at "≥ k" instead of "> k"), which is exactly how a fixed window gets shrunk wrongly.
