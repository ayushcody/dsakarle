# Research: strings/char-frequency (short)

Data: `data/trace.json` (24 frames, 0-23; preset anagram / nagaram; result true). Checker: PASS.

## Already made by the site
| Narration | Source |
|---|---|
| Length check, empty table, count s, check t, spend, return rule | `anchors` |
| bucket = code % 5, 5 buckets, m chained after r in bucket 4, all counts | trace frames 1-23 |
| O(n) time; one count per different letter, O(1) for lowercase a to z | `examples[1].time/space` in content/topics/strings.json |

## Claims the site does not make
None.

## Dropped
Nothing.

## Compression note
24 frames in about 118 s estimated. Frames 10-22 are fast-forwarded (7 frames, then 6 frames per sentence). Every frame has a cue; the answer frame 23 is shown. Needs the full 120 s budget; no go-over needed.
