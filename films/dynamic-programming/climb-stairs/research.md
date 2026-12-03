# Research: dynamic-programming/climb-stairs (algorithm short)

All numbers come from `data/trace.json` (preset `n = 10`, result `89`), checked by `node films/_kit/check-storyboard.mjs films/dynamic-programming/climb-stairs`.
"1 stair or 2" is from the lesson hook question (`numbers_ok`). Time O(n) and "only the last two cells are read, so two variables would do" come from `examples[0]` (`time`, `approach[3]`) in content/topics/dynamic-programming.json.

## Claims the site does not already make
None. Every claim (table of ways, each cell written once, big O of n, two variables enough) is on the site already.

## Dropped
- Any mention that these numbers are the Fibonacci numbers: true, but not needed and not checked here, so not said.

## Method note
No web search was needed for this short.

## Cost card

`cost` = time O(n), space O(n), or O(1) rolling. Source: narration; dp examples[0].time/space.
