# Binary Search film: verified facts

Every number on screen comes from `data/<track>/trace.json` or `code/examples.py` (asserts; run it to regenerate
`code/examples.json` and `scenes/data.js`). Extra claims were checked against primary sources (`sources.md`).

| # | Claim (beat) | Where it comes from | Status |
|---|---|---|---|
| 1 | 1 to 100, yes/no questions; one by one takes up to 100 (s01) | lesson hook.question / paragraphs | site |
| 2 | Find 23 in 2 5 8 12 16 23 38 56 72: mid 4 (16), lo 5, mid 6 (38), hi 5, mid 5 found, 3 looks; candidates 9, 4, 1 (s05) | data/find/trace.json, re-run in examples.py | asserted |
| 3 | Checking from the left would take 6 looks (s05e) | examples.py: index of 23 + 1 | asserted |
| 4 | Predict pause on the trace's predict frame (frame 2, "Right half") (s05b) | trace.predicts[0] | asserted |
| 5 | Secret 78: 50 yes, 75 yes, 88 no, 82 no, 79 no, 77 yes, 78 no; 100 50 25 13 7 4 2 1 (s06) | examples.py game; matches hook.aha | asserted |
| 6 | 7 questions always enough for 1..100 (s06d) | examples.py: max over all 100 secrets = 7 | asserted |
| 7 | Worst-case looks 100→7, 1,000→10, 1,000,000→20 (s07, s11) | examples.py floor(log2 n)+1, brute-forced for 100 and 1000; site template.notes | asserted |
| 8 | O(log n) time, O(1) space (s07b) | lesson template time/space | site |
| 9 | First position ≥ 5 in 1 3 5 5 5 8 12 15 20 is index 2; mid 4 kept with hi = mid (s08) | data/boundary/trace.json, re-run | asserted |
| 10 | Unsorted 38 23 2 56 16 72 5 12 8: mid 4 = 16 < 23, left half (holding 23 at index 1) dropped, returns −1 (s09a) | examples.py | asserted |
| 11 | lo = mid bug: lo 1, hi 2, mid 1 repeats forever on the Boundary preset (s09b) | examples.py (capped loop) | asserted |
| 12 | 1,500,000,000 + 2,000,000,000 > 2,147,483,647; Java wraps to −794,967,296; mid −397,483,648; safe mid 1,750,000,000 (s09c) | examples.py two's-complement arithmetic; JLS 15.18.2 (overflowed int addition keeps the low-order bits, sign may flip); Bloch: "The sum overflows to a negative value" | asserted + source |
| 13 | The midpoint overflow is a real, long-lived bug in Java's library binary search; fix lo + (hi − lo) / 2 (s09c) | Bloch, Google Research blog (2006) | source (not narrated beyond the mechanism) |
| 14 | 1,000 halves to 1 in 10 steps; 2^10 = 1,024 (s11) | examples.py selftest chain; lesson conceptQuiz | asserted |
| 15 | "magnet" comes before "monkey" (s03) | alphabetical order (ma < mo) | checked |

## Corrections and choices made against the source material
- The topic metaphor says you "land on M"; the film lands on the word "magnet" so "monkey comes after" is literally true.
- The site's overflow note says the bug happens "in Java and C++". In C++ signed overflow is undefined behaviour, not a
  wrap, so the film says only that lo + hi "can pass the biggest int" in both, and that *Java* wraps it to a negative.
- The old flat storyboard claimed the bug "hid in widely used code for years" with no source in the narration; dropped.
- The series plan says 100 cards fold "7 folds"; the chain needs the worst-case path, so the secret is 78 (asserted).
