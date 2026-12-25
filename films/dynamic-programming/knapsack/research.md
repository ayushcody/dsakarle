# Research: dynamic-programming/knapsack (algorithm short)

All numbers and letters in the narration come from `data/trace.json` (preset `weights [2,3,4]`, `values [3,4,5]`, `capacity 5`, result 7), checked by
`node films/_kit/check-storyboard.mjs films/dynamic-programming/knapsack`. Rule names are the trace's `anchors`. Frames are skipped
between beats on purpose (fast-forward, listed in the checker warnings); the first frame, the predict frame, its answer and the answer frame are always shown.
Counts such as "six numbers" and "two words" are declared in `numbers_ok` from the preset.

## Claims the site does not already make
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "The cost is the number of cells times the work per cell, and each cell is a single comparison." (O(nW) table, O(1) per cell.) The site already says "time is the number of states times the work per state" (lesson template.notes[1]); the knapsack-specific form is an extra. | s05a | Verified (hedged to the site's own rule; no pseudo-polynomial claim made). | MIT 6.006 lecture 21 notes: https://www.ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/3484e876d81aba07911a1109f5b5e81e_MIT6_006F11_lec21.pdf · Emory CS 253 knapsack notes: https://cs.emory.edu/~cheung/Courses/253/Syllabus/DynProg/Docs/Knapsack.pdf · Williams CS 256 DP notes: https://williams-cs.github.io/cs256-s25/lectures/13-dp2.pdf |

## Dropped / not used
- No history, real-world uses or named edit scripts (the trace only says which neighbour wins, so the film never lists a specific edit sequence beyond that).

## Method note
One WebSearch run (standard mode, results are titles and URLs only; WebFetch not attempted). A reviewer with open network access should open the URLs once before Gate 1 sign-off.

## Cost card

`cost` = time O(n · W), space O(n · W). Source: narration (cells x O(1) per cell); research.md MIT 6.006 / Williams notes; dp template.notes[1] (full table).
