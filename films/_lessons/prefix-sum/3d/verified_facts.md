# Prefix Sum ("The Odometer"): verified facts

Every number on screen comes from `code/examples.py` → `code/examples.json` → `scenes/data.js`
(run `python3 code/examples.py` from this folder; it asserts its results against the site's traces in `../data/*/trace.json`).

| Claim in the film | Source | Status |
|---|---|---|
| Hook: steps between day 3 and day 20; 18 additions per question; asked thousands of times; the same days re-added | `content/topics/prefix-sum.json` `hook.question`, `hook.paragraphs[0]` | site |
| Second question day 5 to day 12 re-adds 8 days that were already added (counter 18 → 26) | `examples.py` (`adds2`, `overlap`) | ✅ code |
| Tara's daily steps (thousands): 6, 7, 5, 8, 9, 6, 7, 8, 5, 9, 7, 6, 8, 7, 9, 6, 8, 7, 5, 9 (story values); total through day 2 = 13,000, through day 20 = 142,000; days 3–20 = 129,000 = 142,000 − 13,000 | `examples.py` (`DAYS`, `P_DAYS`, asserts the direct sum) | ✅ code |
| Aha: total through day 20 − total through day 2; one subtraction for 18 or 18,000 days | `hook.aha` | site |
| An odometer counts the total distance a vehicle has ever travelled (it is not reset, unlike a trip meter) | `mentalModel.metaphor`; Wikipedia "Odometer" (fetched 2026-12-09): odometer vs the resettable trip meter | ✅ web |
| Bus trip 48,213 → 48,240 km = 27 km (story values) | `examples.py` (`bus`) | ✅ code |
| Click: total up to the end − total up to just before the start; everything before the stretch cancels | `mentalModel.click` | site |
| nums = 3, −1, 4, 1, 5, 9; prefix = 0, 3, 2, 6, 7, 12, 21 (one cell longer, prefix[0] = 0, "the total of no numbers at all"); prefix[i] = sum of the first i numbers | `shape.scene`, `mentalModel.glossary`, `data/range-sum/trace.json` `result.prefix` | ✅ code |
| Range query l..r, both ends included | `mentalModel.glossary` (range query, inclusive range) | site |
| Build: 0+3=3, 3+(−1)=2, 2+4=6, 6+1=7, 7+5=12, 12+9=21 | range-sum trace frames 1–6 (`say`), asserted in `examples.py` | ✅ code |
| Predict pause: which two cells for sum(2..4)? options prefix[5]−prefix[2] / prefix[4]−prefix[2] / prefix[5]−prefix[3]; answer prefix[5] − prefix[2] | range-sum trace `predicts` frame 6 | site |
| sum(2..4) = 12 − 2 = 10 = 4 + 1 + 5; sum(0..1) = 2 − 0 = 2; sum(3..5) = 21 − 6 = 15 | trace `result.answers` [10, 2, 15]; `examples.py` | ✅ code |
| A year (365 days), 1,000 questions of 18 days: re-adding 18,000 additions; prefix 365 + 1,000 = 1,365 | `examples.py` (`race`); counting one addition per day as the site does (`hook.paragraphs[0]`) | ✅ code |
| Build O(n), each query O(1), total n + q vs up to n · q | `template.time`, `template.notes[0]`, `conceptQuiz[2]` | site |
| Subarray sum k: nums 2, −3, 4, 1, −2, 3, k = 3; running sums 2, −1, 3, 4, 2, 5; four stretches (0..2, 2..4, 1..5, 5..5); at index 2 need = 0, the starting zero; works with negatives | `data/subarray-sum-k/trace.json` (`result` 4, predicts); `examples.py` asserts each stretch sums to 3 | ✅ code |
| Off-by-one: prefix[4] − prefix[2] = 7 − 2 = 5 misses nums[4] = 5; the right cell is prefix[r + 1] | `template.notes[2]`; `examples.py` (`WRONG`) | ✅ code |
| Without the leading zero, a query from index 0 needs a special case | `template.notes[1]`, `conceptQuiz[3]` | site |
| A million numbers of up to 10,000 can total 10,000,000,000, past the biggest 32-bit int (2,147,483,647) | `template.notes[5]`; Oracle Java 8 API `Integer.MAX_VALUE` = 2³¹ − 1 (fetched 2026-12-09); `examples.py` | ✅ web + code |
| On screen, a Java `int` holding 1,000,000 × 10,000 stores 1,410,065,408 (not 10,000,000,000) | Java: `int x=1000000, y=10000; System.out.println(x*y);` printed 1410065408 (run locally). It matches 32-bit two's complement, (10^10 + 2^31) mod 2^32 − 2^31, asserted in code/examples.py as `wrap32`. Labelled as Java only, because C++ signed overflow is undefined. The narration says only "far past the biggest thirty-two-bit int". Earlier version showed −2,147,483,648, which was wrong for this product: corrected. | ✅ code |
| Java `long` is 64-bit; C++ `long long` is at least 64 bits | Oracle Java Tutorials "Primitive Data Types"; cppreference "Fundamental types" (both fetched 2026-12-09) | ✅ web |
| Spot it: Range Sum Query - Immutable, Subarray Sum Equals K, Find Pivot Index; not when the array changes, not for max/min, not for one window once (sliding window) | `examples[].title`, `recognise.useWhen`, `recognise.notWhen` | site |
| Self-test: prefix [0, 4, 6, 13, 14], sum(1..2) = prefix[3] − prefix[1] = 13 − 4 = 9 | `conceptQuiz[1]`; `examples.py` (`TEST`) | ✅ code |
| Stage tracks "Range sum queries" and "Subarrays that sum to k" | `stage.tracks[].label` | site |

Corrected / changed from the older flat storyboard (`../storyboard.json`): the older script spoke "18,000 days" as digits and
did not show the range-sum predict question; this film uses the trace's predict frame. The older s01c claims (summed-area
table, Viola-Jones) were dropped for length, not because they were wrong.
Dropped: Fenwick trees by name, 2D prefix sums, parallel scan.
