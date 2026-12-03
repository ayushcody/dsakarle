# Research: greedy/merge-intervals (short)

Data: `data/`. Every number is checked by `node films/_kit/check-storyboard.mjs greedy/merge-intervals`. Searches were WebSearch only (WebFetch not used); results are summaries of the pages listed.

## Already made by the site
Sort by start so overlaps are neighbours, extend or start new (trace `say` and `anchors`). Sort O(n log n) plus a single sweep: `template.notes[3]` (written for scheduling; the same shape holds here, since the sweep is one pass).

## Claims the site does not make
| Claim | Status | Sources |
|---|---|---|
| "Sorting costs big O of n log n, the sweep is one pass, so the sort dominates" for merge intervals. | Follows from the trace (one pass over a sorted list) and the standard analysis; not separately sourced on the web. Hedged by wording. | none; reasoning only |

## Dropped
Any real-world use of interval merging (calendars, ranges): not checked, not said.

## Method note
Wording for rules with symbols (`= 0`, `−∞`, `+= 1`) is spoken naturally and is not tagged with an `r_` cue, because the checker strips symbols when comparing a cue with the anchor (see the batch review file).

## Cost card

`cost` = time O(n log n), space O(n). Source: narration; sorting examples[2] (space: O(n) for the output).
