# Sorting: verified facts

Every number on screen comes from `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (run `python3 code/examples.py`;
it asserts its own results and re-runs the site's traces in `../data/{insertion,merge,bubble,selection,quick,heap}/trace.json`).

| Claim in the film | Source | Status |
|---|---|---|
| Insertion track preset: nums 5 2 4 6 1 3 -> 1..6; key 2 slides past 5; key 4 past 5, stops at 2; 6 stays; 1 slides past 6 5 4 2; 3 past 6 5 4; 12 comparisons, 9 slides | `data/insertion/trace.json` (33 frames), re-run in `examples.py` | ✅ |
| Predict pause on frame 8: key 4, left card 2 -> "place the key here" | trace `predicts` (frame 8) | ✅ |
| The page's picture: nums 2 4 7 9 _ 3, j at index 3, key = 5, "sorted hand", "key held aside", "not placed yet" | `content/topics/sorting.json` shape.scene + callouts | ✅ |
| Merge track: 5 2 4 7 1 3 2 6; pairs 25 47 13 26; fours 2457 1236; final 1 2 2 3 4 5 6 7; three levels; the tie at frame 39 (left 2 goes first) | `data/merge/trace.json`, re-run in `examples.py` | ✅ |
| Ten cards take "a few dozen" moves: n(n-1)/4 = 22.5 on average; the film's fixed shuffle of ten takes 24 slides | `hook.paragraphs[0]`; `examples.py` cards | ✅ |
| A million shuffled scores: about n x n / 4 moves = 249,999,750,000 ("around two hundred and fifty billion"); at 10^9 a second, 250 s ("over four minutes") | `hook.paragraphs[1]`; average inversions of a random permutation = n(n-1)/4, and insertion sort's slides equal the inversions (course notes, see sources.md) | ✅ |
| Merge sort: n log2 n = 19,931,569 ("around twenty million"), 0.02 s ("a fiftieth of a second"); halving goes ceil(log2 10^6) = 20 levels | `hook.aha`; `examples.py` big | ✅ |
| Quick sort with the last number as pivot on an already sorted list is n²: 8 sorted numbers take 8 x 7 / 2 = 28 comparisons; a random (or median-of-three) pivot fixes it | `template.notes[3..4]`; Wikipedia "Quicksort" (Lomuto "degrades to O(n2) when the array is already in order"; random pivot / median-of-three) | ✅ corrected, see below |
| Insertion sort is n² on shuffled input, O(n) on sorted input, stable, in place, good for small or nearly sorted input | Wikipedia "Insertion sort" (adaptive, stable, O(1) space, fast on very small arrays) | ✅ |
| Self-test: hand 1..6 already in order -> 5 comparisons, 0 slides | `examples.py` selftest | ✅ |
| Stable sort keeps equal items in their original order; merge sends ties left (stable); quick sort isn't stable | topic glossary "stable"; merge trace frame 39; Python Sorting HOWTO ("Sorts are guaranteed to be stable"); Wikipedia "Quicksort" ("Most implementations of quicksort are not stable") | ✅ |
| Only the smallest: one pass; top k: a heap does less work; Sort Colors (0, 1, 2): counting beats a comparison sort | `recognise.notWhen[0..1]`, examples (Sort Colors approach) | ✅ |
| Other tracks: bubble (5 1 4 2 8, stops after a pass with no swap), selection (29 10 14 37 13), quick (4 7 1 6 2 8 3 5, pivot 5 lands at index 4), heap (4 10 3 5 1 7) | their `trace.json` files (frames played as-is) | ✅ |
| No comparison sort beats n log n in the worst case (log2 n! comparisons) | Wikipedia "Comparison sort" | ✅ (not narrated; kept out for length) |

## Corrected / tightened from the source
- `template.notes[3]` gives quick sort's sorted-input worst case as "n + (n − 1) + ... + 1 comparisons". A Lomuto partition of m numbers makes
  m − 1 comparisons, so the sum is (n − 1) + ... + 1 = n(n − 1)/2: 28 for 8 numbers (checked in `examples.py`). The film shows 28.
- The film calls the shifts "slides" (the trace says "slides one slot right") and never claims a fixed "n²/4" for a specific hand:
  n(n − 1)/4 is the *average* over shuffles, so the cold open says "a few dozen" and the million figure is "around".
- Series plan says the run uses bubble, selection then merge; the film follows the lesson's own hook and shape (insertion as the main
  track, as in `research.md`), and gives merge its own scene. Bubble and selection get one shot each.
