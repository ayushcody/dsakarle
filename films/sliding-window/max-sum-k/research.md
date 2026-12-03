# Research: sliding-window/max-sum-k (algorithm short)

All numbers in the narration come from `data/trace.json` (preset `nums = [2, 1, 5, 1, 3, 2]`, `k = 3`, result `9`),
checked by `node films/_kit/check-storyboard.mjs films/sliding-window/max-sum-k`.
Rule names are the trace's `anchors`, spoken with `nums[right]` read as "nums of right".
O(n) time and O(1) space come from the lesson's `template.time` and `template.space`. "Each element is added once and dropped at most once"
comes from `template.notes[0]` (the site already says it).

## Claims the site does not already make

| # | Claim in the narration | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Adding every window from scratch would cost about n times k." (The brute force sums each of the n − k + 1 windows with k additions: O(n·k).) | s04a | Verified. The wording is hedged ("about"); it is an upper-bound shape, not an exact count. The site's hook gives the same arithmetic for one example (22 stretches × 3 = 66 additions) but never says "n times k". | GeeksforGeeks, "Sliding Window Technique" (nested-loop version labelled O(n*k)): https://www.geeksforgeeks.org/?p=141863 · GeeksforGeeks, "Find maximum (or minimum) sum of a subarray of size k": https://www.geeksforgeeks.org/find-maximum-minimum-sum-subarray-size-k/amp/ · Naukri Code360, "Sliding Window" ((N−K+1)·K iterations, O(N·K)): https://www.naukri.com/code360/library/sliding-window · freeCodeCamp, "Sliding Window Technique": https://www.freecodecamp.org/news/sliding-window-technique/ |
| 2 | Worked example agrees with an outside source: for [2, 1, 5, 1, 3, 2] and k = 3, the window sums are 8, 7, 9, 6 and the answer is 9 from [5, 1, 3]. | s02a–s04a | Verified (also identical to the trace). | Medium, "Mastering the sliding window technique: max sum subarray in Python": https://medium.com/@lovelyndavid/mastering-the-sliding-window-technique-max-sum-subarray-in-python-1a843f62e114 |

## Dropped / not used
- None of the short's narration relies on an unverified claim. Real-world uses (moving averages, TCP) live in the lesson film, not the short.

## Method note
WebFetch could not reach en.wikipedia.org or usaco.guide from this session (host not allowed by the network policy),
so verification used WebSearch result pages and summaries. A reviewer with open network access should open the URLs above once
before Gate 1 is signed off.
