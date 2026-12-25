# Research: dynamic-programming/lis (algorithm short)

All numbers and letters in the narration come from `data/trace.json` (preset `a = [10, 9, 2, 5, 3, 7]`, result 3), checked by
`node films/_kit/check-storyboard.mjs films/dynamic-programming/lis`. Rule names are the trace's `anchors`. Frames are skipped
between beats on purpose (fast-forward, listed in the checker warnings); the first frame, the predict frame, its answer and the answer frame are always shown.
Counts such as "six numbers" and "two words" are declared in `numbers_ok` from the preset.

## Claims the site does not already make
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Each number checks every earlier one, so that's big O of n squared." O(n^2) for the dp-over-prefixes version (an O(n log n) method exists but is not the one traced; the film does not claim O(n^2) is optimal). | s05a | Verified (Williams CS 256 notes; MIT 6.006). | MIT 6.006 lecture 21 notes: https://www.ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/3484e876d81aba07911a1109f5b5e81e_MIT6_006F11_lec21.pdf · Emory CS 253 knapsack notes: https://cs.emory.edu/~cheung/Courses/253/Syllabus/DynProg/Docs/Knapsack.pdf · Williams CS 256 DP notes: https://williams-cs.github.io/cs256-s25/lectures/13-dp2.pdf |

## Dropped / not used
- No history, real-world uses or named edit scripts (the trace only says which neighbour wins, so the film never lists a specific edit sequence beyond that).

## Method note
One WebSearch run (standard mode, results are titles and URLs only; WebFetch not attempted). A reviewer with open network access should open the URLs once before Gate 1 sign-off.

## Cost card

`cost` = time O(n²), space omitted (not stated by the site; not verified). Source: narration; lib/tracers/dynamic-programming/lis.ts; space not stated by site.
