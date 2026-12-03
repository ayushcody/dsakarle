# Research: heaps/kth-largest (algorithm short)

All numbers come from `data/trace.json` (LeetCode 215 preset `nums = [3, 2, 3, 1, 2, 4, 5, 5, 6]`, `k = 4`, result 4), checked by `node films/_kit/check-storyboard.mjs films/heaps/kth-largest`.
"Nine numbers" is declared in `numbers_ok` from `trace:preset.value.nums.length`.

## Already made by the site
- A min-heap of size k, root is the k-th largest; the weakest of the group on top, ready to be evicted: `template.notes[4]`, `examples[0].approach`.
- Time O(n log k), space O(k): `examples[0].time`, `examples[0].space`. "Each add costs O(log k)": `examples[1]` (the heap never grows past k + 1).

## Claims the site does not make
None.

## Method note
WebFetch was not used; verification used WebSearch result pages and summaries only. A reviewer with open network access should open the URLs once before Gate 1 is signed off.

## Cost card

`cost` = time O(n log k), space O(k). Source: narration; heaps examples[0].time/space.
