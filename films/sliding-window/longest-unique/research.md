# Research: sliding-window/longest-unique (algorithm short)

All numbers and letters come from `data/trace.json` (preset `s = "abcabcbb"`, result `3`), checked by
`node films/_kit/check-storyboard.mjs films/sliding-window/longest-unique`. Rule names are the trace's `anchors`
(`s[right]` spoken as "s of right", `s[left]` as "s of left"). "big O of n time" is the lesson's `template.time`.

## Already made by the site (no outside source needed)
| Narration | Site source |
|---|---|
| "Each letter joins once and leaves at most once" | `template.notes[0]` |
| "The set grows with the window or the alphabet" | `template.notes[2]` |
| Drop-until-free ("shrink while that letter is already in the set") | `examples[2].approach[1]`; frames' `say` |
| Frame-by-frame windows, lengths and ties | the frames' `say` text |

## Claims the site does not make
None. No web claim is used, so nothing was searched. Space is not given as a formula in the film; the site's own
`examples[2].space` (`O(min(n, alphabet size))`) is paraphrased as "grows with the window or the alphabet".

## Dropped
- Nothing dropped.

## Compression
Frames 15–24 are skipped: they repeat the same drop, add, tie pattern for b and c. The beat says so ("Skip ahead") and shows a fast-forward mark.
Every shown frame is cued, and the answer frame 39 is shown. The second `expand-or-shrink` and all `new-best` predicts are left to the Stage.

## Cost card

`cost` = time O(n), space O(min(n, alphabet)). Source: narration; sliding-window examples[2].space O(min(n, alphabet size)).
