# Research: searching/rotated-search (short)

All numbers come from `data/trace.json` (preset `nums = [6, 7, 8, 1, 2, 3, 4, 5]`, `target = 2`, result `4`); checker PASS.
Rule cues: `r_check` and `r_inside` only. The other anchors contain symbols (`lo = 0`, `≤`, `− 1`) that the checker's rule-text comparison strips, so a spoken form ("lo equals 0") cannot match; they are shown in the rail instead.
Predict: frame 2 `which-half-sorted` (the trace also has frame 3 and 8 `go-where`; not paused on, to fit 120 s).

## Claims the site does not already make
None needed. "Each round throws away about half the cells, so big O of log n, big O of 1 space" is `template.time/space`; "repeated values can break this guarantee" is `template.notes[1]` (site: worst case O(n) with duplicates).

## Dropped
- Nothing. No outside claim is used.

## Method note
No web lookup needed.
