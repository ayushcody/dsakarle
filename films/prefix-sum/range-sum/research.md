# Research: prefix-sum/range-sum (algorithm short)

All numbers come from `data/trace.json` (preset `nums = [3, -1, 4, 1, 5, 9]`, queries (2,4), (0,1), (3,5), result prefix `[0, 3, 2, 6, 7, 12, 21]`, answers `[10, 2, 15]`),
checked by `node films/_kit/check-storyboard.mjs films/prefix-sum/range-sum`.
Rule name "Start prefix with a 0 in front" is the trace anchor `init`. O(n) build / O(1) per query is the lesson's `template.time`.
"Prefix 5, not prefix 4: the range includes index 4" is `template.notes[2]`; "a query from index 0 needs no special case" is the frame 10 `say`.

## Claims the site does not already make
None. The narration makes no outside claims.

## Not given rule cues
The `build` and `query` anchors contain bracket expressions with spaces (`prefix[i + 1] = prefix[i] + nums[i]`, `sum(l..r) = prefix[r + 1] − prefix[l]`). The checker's `ruleNorm` cannot match any speakable wording, so these two rules are said in plain words ("prefix 1 is 0 plus 3", "12 minus 2 is 10") with no `r_build` / `r_query` cue. `r_init` is used.

## Method note
No web search was needed.
