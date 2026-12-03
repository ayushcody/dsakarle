# Research: sorting/bubble-sort (algorithm short)

All numbers come from `data/trace.json` (preset `nums = [5, 1, 4, 2, 8]`, result `[1, 2, 4, 5, 8]`, 22 frames, 3 passes), checked by
`node films/_kit/check-storyboard.mjs films/sorting/bubble-sort`. Rule names are the trace's `anchors`, spoken verbatim.
The site (lesson.json) makes no complexity claim about bubble sort, so the closing cost line is researched below.

| # | Claim in the narration | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Bubble sort costs about n squared steps on average." | s05a | Verified (quadratic comparisons; worst case reverse-sorted needs about n squared swaps). Hedged with "about". | Kansas State CC310, "Bubble Sort Time Complexity": https://textbooks.cs.ksu.edu/cc310/06-search-sort/14-bubble-time/ · OpenDSA, "The Cost of Exchange Sorting": https://opendsa.cs.vt.edu/ODSA/Books/CS3/html/ExchangeSort.html |
| 2 | "A sorted row ends after a single pass." (with the swapped flag, as in the film) | s05a | Verified for the early-exit version only, which is the version the film shows. A plain version without the flag still does all passes (Baeldung says best case O(n squared) there). | Wikipedia, "Bubble sort": https://en.wikipedia.org/wiki/Bubble_sort · UMD CMSC 351 notes: https://www.math.umd.edu/~immortal/CMSC351/notes/bubblesort.pdf · Baeldung: https://www.baeldung.com/cs/bubble-sort-time-complexity |

## Dropped
- Any "bubble sort is never used" or popularity claim: not checked, not said.
- Exact comparison count n(n-1)/2: search results did not state it exactly; not said.

## Method note
WebFetch is blocked for many hosts here; verification used WebSearch result summaries only. Open the URLs once before sign-off.
