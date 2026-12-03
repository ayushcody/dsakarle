# Research: stacks/largest-rectangle (short)

Data: `data/trace.json` (preset heights 2, 1, 5, 6, 2, 3; result 10). Checked with `node films/_kit/check-storyboard.mjs films/stacks/largest-rectangle`.

## Already made by the site (no outside source needed)
| Narration | Source |
|---|---|
| Bars kept in rising height; a shorter bar pops taller ones and fixes their rectangle; sentinel of height 0 closes the rest | trace `anchors`, frame `say`; lesson `practice[7].insight` |
| Each bar pushed once, popped once, so O(n) | lesson `template.notes[0]` (general stack pass), `template.notes[4]` |

## Claims the site does not make
None.

## Dropped
Nothing.

## Notes
- Length: 117.8 s estimated, all 31 frames shown (frames 4-15 and 16-26 are single beats with a cue per frame, so the narration is terse). Frame-level cues are very short phrases, so the TTS pace should be checked at voice time.
