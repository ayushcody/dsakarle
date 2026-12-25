# Research: sorting/heap-sort (algorithm short)

Numbers come from `data/trace.json` (preset `nums = [4, 10, 3, 5, 1, 7]`, result `[1, 3, 4, 5, 7, 10]`), checked by `node films/_kit/check-storyboard.mjs films/sorting/heap-sort`.
The site's sorting lesson does not state heap sort's cost, so the closing line was checked on the web.

## Claims the site does not already make
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | Heap sort takes big O of n log n time (all cases). | s04a | Verified (several sources agree; build-heap is O(n), the extractions drive the total to O(n log n)). | https://en.wikipedia.org/wiki/Heapsort · https://brilliant.org/wiki/heap-sort/ · https://www.codecademy.com/article/data-structures-and-algorithms-heapsort-conceptual |
| 2 | It sorts in place (constant extra space). The narration says only "in place". | s04a | Verified. | https://en.wikipedia.org/wiki/Heapsort · https://courses.cs.washington.edu/courses/cse373/19au/lectures/21 |
| 3 | It is not stable. | s04a | Verified. | https://en.wikipedia.org/wiki/Heapsort · https://courses.cs.washington.edu/courses/cse373/19au/lectures/21/handout.pdf |

## Dropped
None.

## Method note
WebSearch only; WebFetch was not used, so the URLs come from the search result list and summaries. A reviewer with open network access should open them once.

## Cost card

`cost` = time O(n log n), space O(1). Source: narration; research.md verified (Wikipedia/UW CSE 373: in place).
