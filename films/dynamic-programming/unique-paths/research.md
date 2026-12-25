# Research: dynamic-programming/unique-paths (algorithm short)

All numbers come from `data/trace.json` (preset `m = 3`, `n = 4`, result `10`), checked by `node films/_kit/check-storyboard.mjs films/dynamic-programming/unique-paths`.
Time O(m · n) and "one rolling row is enough" come from `template.time`, `examples[1]` (`space`) and `template.notes[2]` in content/topics/dynamic-programming.json.
Rule names `r_base` and `r_look` match the trace anchors.

## Claims the site does not already make
None.

## Dropped
- The closed form for the count (a binomial coefficient): true, but not checked in this session and not on the site, so not said.

## Method note
No web search was needed. Checker limitation: rule cues for `init` and `fill` cannot be matched by speech ("m × n", "dp[r][c]" normalise to words the narrator cannot say naturally), so those two rules are not given `r_` cues.
