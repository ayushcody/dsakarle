# Research: sliding-window/min-len-target (algorithm short)

All numbers come from `data/trace.json` (preset `nums = [2, 3, 1, 2, 4, 3]`, `target = 7`, result `2`), checked by
`node films/_kit/check-storyboard.mjs films/sliding-window/min-len-target`. Rule names are the trace's `anchors`
(`nums[right]` spoken as "nums of right"). The only number not in a frame, `1` in "big O of 1 space", is declared in `numbers_ok`
from `lesson:template.space`; "big O of n time" is `template.time`.

## Already made by the site (no outside source needed)
| Narration | Site source |
|---|---|
| "Each number joins once and leaves at most once" | `template.notes[0]` |
| "Positive numbers make shrinking safe, since it always lowers the sum" | `examples[1].approach[3]` (Minimum Size Subarray Sum): "Numbers are positive, so shrinking always lowers the sum." |
| Frame-by-frame sums, lengths and records | the frames' `say` text |

## Claims the site does not make
None. No web claim is used, so nothing was searched. (The LeetCode problem number and any brute-force cost were deliberately left out.)

## Dropped
- Nothing dropped. The negatives trap ("shrinking can raise the sum, so use prefix sums") belongs in the lesson film, not this short.

## Compression
Frames 12–27 (16 frames, the second pass of grow/shrink) are narrated in one fast-forward beat, with every frame still cued. The answer frame 28 is shown.

## Cost card

`cost` = time O(n), space O(1). Source: narration; sliding-window examples[1].
