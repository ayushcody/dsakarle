# Research: searching/rotated-min (short)

All numbers come from `data/trace.json` (preset `nums = [4, 5, 6, 7, 0, 1, 2]`, result `0`); checker PASS.
Rule cue: `r_compare` only (the other anchors contain symbols the checker strips). Predict: frame 1 `min-side` (frames 4 and 7 exist in the trace; not paused on, to fit 120 s).

## Claims the site does not already make
None. O(log n) time and O(1) space are `template.time/space`; the compare-with-last-cell rule is `template.notes[2]`. "Reading every number would cost big O of n" is the plain scan cost from `template.notes[3]`.

## Dropped
- Nothing.

## Method note
No web lookup needed.

## Cost card

`cost` = time O(log n), space O(1). Source: narration; searching template/examples[1].
