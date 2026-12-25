# Research: recursion/factorial (algorithm short)

All numbers come from `data/trace.json` (preset fact(4), result 24); checked with `node films/_kit/check-storyboard.mjs films/recursion/factorial`.
Rule cue: only `r_base` ("Base case: return 1") is used. The other anchors contain symbols (`n <= 1`, `fact(n - 1)`, `n × smaller`) that cannot be spoken and still match the checker's rule-name comparison, so those rules are described in plain words without an `r_` cue.

| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Fact of n makes n calls, and the stack is at most n deep, so big O of n time and big O of n space." | s04a | Verified. The site's conceptQuiz already says "fact(n) makes n calls"; O(n) space from stack depth is standard. | HKU course notes, "Factorial": https://i.cs.hku.hk/~hkual/Notes/DivideAndConquerRecursion/factorial.html · GeeksforGeeks, factorial using recursion (Java): https://www.geeksforgeeks.org/?p=591929 · Runestone, "Big-O of recursive calls": https://runestone.academy/ns/books/published/welcomeprogramming/big-o_recursive-calls.html |

## Dropped
- Nothing dropped.

## Method note
WebFetch was not tried on blocked hosts; verification used WebSearch result summaries only, so a reviewer with open network access should open the URLs once before Gate 1 is signed off.

## Cost card

`cost` = time O(n), space O(n). Source: narration; research.md verified (HKU/Runestone).
