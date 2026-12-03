# Research: sorting/selection-sort (algorithm short)

All numbers come from `data/trace.json` (preset `nums = [29, 10, 14, 37, 13]`, result `[10, 13, 14, 29, 37]`, 24 frames), checked by
`node films/_kit/check-storyboard.mjs films/sorting/selection-sort`. Rule names are the trace's `anchors`, spoken verbatim.
The site (lesson.json) makes no complexity claim about selection sort, so the closing cost line is researched below.

| # | Claim in the narration | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Selection sort scans everything that is left in every round, so it takes about n squared comparisons even on a sorted row." | s05a | Verified: OpenDSA lists Theta(n squared) comparisons for selection sort in best, average and worst cases (no early exit). Hedged with "about". | OpenDSA, "The Cost of Exchange Sorting": https://opendsa.cs.vt.edu/ODSA/Books/CS3/html/ExchangeSort.html · Wikipedia, "Selection sort": https://en.wikipedia.org/wiki/Selection_sort |
| 2 | "...but at most a swap per round." | s05a | Verified: selection sort does Theta(n) swaps (at most n minus 1, one per slot) in every case. The film's frame 18 shows a round with no real move ("already the smallest"). | OpenDSA (same page) · Wikipedia, "Selection sort" |

## Dropped
- "Selection sort is unstable" and "minimises writes" comparisons: not needed, not said.
- Exact count n(n-1)/2: search results did not state it exactly; not said.

## Method note
WebFetch is blocked for many hosts here; verification used WebSearch result summaries only. Open the URLs once before sign-off.
