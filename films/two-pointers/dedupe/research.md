# Research: two-pointers/dedupe (algorithm short)

All numbers come from `data/trace.json` (preset `nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]`, result `5`), checked by
`node films/_kit/check-storyboard.mjs films/two-pointers/dedupe`. Rule names are the trace `anchors`, with `nums[fast]` read as "nums of fast".
Declared `numbers_ok`: "1" (space O(1), `template.space`). The fast-forward beat has no "step 13 to 22" counter in the narration: the checker has no source for those frame numbers.

## Claims the site already makes
slow = last unique number kept, fast reads ahead (`mentalModel.glossary`); in place; O(n) time and O(1) space with both pointers only moving forward (`template.notes[3]`).

## Claims the site does not make
None. "Each number was read once by fast and written at most once" follows from the trace (fast moves once per read; slow moves only on a write).

## Dropped
Nothing. Searches (WebSearch, standard mode; WebFetch was not used, so only search result summaries were read). Results were tutorials and blog posts, not primary references.

## Cost card

`cost` = time O(n), space O(1). Source: narration; two-pointers template.notes[3].
