# Research: two-pointers/container-water (algorithm short)

All numbers come from `data/trace.json` (preset `heights = [1, 8, 6, 2, 5, 4, 8, 3, 7]`, result `49`), checked by
`node films/_kit/check-storyboard.mjs films/two-pointers/container-water`. Rule names are the trace `anchors`.
The anchor `measure` ("Area = shorter wall × width") is not cued as a rule because "=" and "×" cannot be spoken so that the checker's normaliser matches; the narration says "water held is the shorter wall times the width" instead.
Declared `numbers_ok`: "1" (space O(1), `template.space`).

## Claims the site already makes
"Moving the taller wall inward can only make the container narrower and no taller, so it can't help"; always move the shorter wall; O(n) time, O(1) space (`examples[2].approach`, `template`).

## Verified on the web (corroboration only)
Same argument for moving the shorter wall and O(n)/O(1): Lei Mao, "Simple Proof To The Container With Most Water Problem" https://leimao.github.io/blog/Proof-Container-With-Most-Water-Problem · Hello Interview https://www.hellointerview.com/learn/code/two-pointers/container-with-most-water (tie case: either pointer may move). Only search result summaries were read; WebFetch was not used.

## Dropped
Nothing.

## Cost card

`cost` = time O(n), space O(1). Source: narration; two-pointers template/examples[2].
