# Research: queues/window-max (algorithm short)

Numbers come from `data/trace.json` (nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3, result [3, 3, 5, 5, 6, 7]); checked by `node films/_kit/check-storyboard.mjs films/queues/window-max`.
Rule names are the trace anchors, spoken verbatim (`nums[i]` as "nums of i"). "Each index is pushed once and popped at most once, so O(n)" and "O(k) for the deque" are the site's own words (`content/topics/queues.json`: `template.notes[4]`, `examples[2]`). "Minus 1" is how the film says -1.

## Claims checked on the web (supporting only; the site already makes them)
| Claim | Status | Sources |
|---|---|---|
| Monotonic deque gives sliding window maximum in O(n): each index is pushed once and popped at most once; deque stores indexes so the front can be checked against the window; O(k) space | Verified (WebSearch result summaries only; WebFetch not used) | https://demonstrations.wolfram.com/SlidingWindowMaximumsInON/ · https://algomaster.io/learn/dsa/sliding-window-maximum · https://www.educative.io/courses/grokking-coding-interview/np/solution-sliding-window-maximum · https://leetcode.com/discuss/general-discussion/1061744/topic-2-monotonic-stack-or-deque |

## Dropped
Nothing. (Heap alternative O(n log n) is in the site's recognise quiz but not said in this short.)

## Method note
Search summaries only; a reviewer with open network access should open the URLs once before sign-off.

## Cost card

`cost` = time O(n), space O(k). Source: narration; queues examples[2].
