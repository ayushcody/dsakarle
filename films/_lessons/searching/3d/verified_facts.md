# Searching film: verified facts

Every number on screen comes from `../data/<track>/trace.json` (via `code/make_traces.py` → `scenes/traces.js`) or
`code/examples.py` → `code/examples.json` → `scenes/data.js`. `python3 code/examples.py` asserts every value below.

| Claim (beat) | Value | Source / check |
|---|---|---|
| Phone contacts are alphabetical; jump to P (s01a) | — | site `hook.paragraphs[0]` |
| "about two seconds" in the phone (s01a) | ≈ 2 s | site `hook.question` ("a couple of seconds") |
| Five hundred shuffled slips, worst case read all (s01a, s03b) | 500 | site `hook.paragraphs[1]`; asserted in examples.py |
| "The question didn't change, the storage did" (s01c) | — | site `hook.aha` |
| Prereq: arrays (s02a) | — | `content/curriculum.json` prereqs; callback to the arrays film's lockers |
| Halving 16 cards: 16, 8, 4, 2, 1 (s02b) | [16,8,4,2,1] | examples.py `FOLD16`, `RANGES16` (card 11) |
| Pile / title-order shelf / catalogue "shelf 4, slot 12" (s03a) | 4, 12 | site `mentalModel.metaphor` |
| 500 books: pile up to 500 looks, sorted shelf at most 9, catalogue about 1 (s03b) | 500 / 9 / 1 | examples.py: floor(log2 500) + 1 = 9 |
| "Raw means scan it, sorted means halve it, hashed means jump to it" (s03b, s10a) | — | site `mentalModel.click` |
| Linear search works on any order (s04a) | — | site glossary "linear search" |
| Rotated sorted array 4 5 6 7 0 1 2 = sorted ring 0 1 2 4 5 6 7 cut before 4 (s04a) | cut = 3 | site `shape.scene.cells`; asserted |
| Pivot: where it drops (7 → 0), "one half is always in order", lo/hi/mid (s04c) | pivot index 4, mid 3 | site glossary + `template.notes[0]` + shape callouts |
| Search space = cells that could still hold the target (s04c) | — | site glossary "search space" |
| Run: 6 7 8 1 2 3 4 5, target 2 → index 4 in 3 rounds; predict on frame 2 (s05) | 4, 3 | `data/search/trace.json` frames 0–13; re-run in examples.py |
| One million sorted names: at most 20 looks; 1,000,000 → 500,000 → 250,000 (s06a) | 20 | examples.py `binary_worst(1e6) = 20`; Wikipedia "Binary search algorithm" (floor(log2 n)+1 comparisons) |
| Double the list → one more look (s06b) | 21 for 2,000,000 | examples.py asserted |
| Scan O(n), halve O(log n), hash map O(1) on average; sorting first costs more than one scan (s06b) | — | site `template.notes[3..5]`, `recognise.notWhen[2]` |
| Minimum of 4 5 6 7 0 1 2: compare mid with the last cell; 0 at index 4 in 3 rounds (s07) | 0, 4, 3 | `data/min/trace.json`; site `template.notes[2]`; re-run in examples.py |
| Trap 1: plain binary search for 7 in 6 7 8 1 2 3 4 5 visits mids 3, 5, 6, 7 and returns −1; 7 is at index 1 (s08a) | [3,5,6,7] | examples.py `plain_binary` |
| Trap 2: duplicates 1 0 1 1 1 — lo, mid, hi all 1; trim one cell; worst case O(n) (s08b) | — | site `template.notes[1]`, `conceptQuiz[4]` |
| Trap 3: min of 1 2 3 4 5 comparing with the first cell returns 4, not 1 (s08b) | 4 vs 1 | examples.py `rotated_min(yard="lo")` |
| Spot it: Search in Rotated Sorted Array, Find Minimum in Rotated Sorted Array, Search a 2D Matrix; not for unsorted data or a linked list (s09a) | — | site `examples[].title`, `recognise` |
| Self-test: 4 5 6 7 0 1 2, target 5, mid 3 holds 7 → left half 4..7 in order, 5 fits, 5 at index 1 (s10) | 1 | examples.py asserted |

## Corrections against the source material
- The old flat storyboard (`../storyboard.json`) used "a couple of seconds"; the film says "about two seconds" (same meaning, easier to say).
- `research.md` planned a BST/TreeMap and Python dict/bisect line; dropped (not needed, keeps the film under 8 min).
- The series plan's signature ("sorted ring cut and rotated") uses the lesson's own shape array (4 5 6 7 0 1 2), not the trace preset, so the "Name it" picture matches the lesson page exactly.
