# Research: recursion/fib-memo (algorithm short)

fib(5) with a shared memo, 22 frames, result 5, 9 calls vs 15 for plain recursion (gauge label of the trace). Frames 1–5 are skipped as a fast-forward ("Empty memos send fib of 5, 4 and 3 down to fib of 2"); the numbers 4 and 3 are checked against `frames.3.say` and `frames.5.say`.
Rule cue `r_hit` matches the anchor. Time O(n), space O(n) come from the lesson's Fibonacci example (`examples.0`: time O(n), space O(n)).

| # | Claim | Beat | Status |
|---|---|---|---|
| 1 | "That's the heart of dynamic programming" (remembering answers) | s04a | Already on the site (conceptQuiz explanation: remembering the answers is dynamic programming, and the lesson's notes). |

## Dropped
- Nothing dropped; no outside claims.

## Method note
No web claims were needed. WebFetch was not tried on blocked hosts; verification used WebSearch result summaries only, so a reviewer with open network access should open the URLs once before Gate 1 is signed off.

## Cost card

`cost` = time O(n), space O(n). Source: narration; recursion examples[0].
