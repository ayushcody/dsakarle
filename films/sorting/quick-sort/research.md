# Research: sorting/quick-sort (algorithm short)

Numbers come from `data/trace.json` (preset `nums = [4, 7, 1, 6, 2, 8, 3, 5]`, result `[1..8]`), checked by `node films/_kit/check-storyboard.mjs films/sorting/quick-sort`.
Claims all come from the site (`template.notes[2]` and `[3]`): O(n log n) on average, O(n squared) in the worst case (a bad pivot, e.g. the biggest every time), in place, not stable.

## Claims the site does not already make
None.

## Dropped
None.

## Method note
No web search was needed.

## Cost card

`cost` = time O(n log n) avg, space O(log n) avg. Source: narration; sorting template.notes[2] (avg recursion stack).
