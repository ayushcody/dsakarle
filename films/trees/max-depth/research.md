# Research: trees/max-depth (short)

Data: `data/trace.json` (16 frames, 0–15), preset `[3, 9, 20, null, null, 15, 7]`, result `3`, one predict (frame 14, `depth-here`, answer 3). Every frame 0–15 is shown with a cue.

## Claims
All made by the site: depth counts nodes on the longest root-to-leaf path (lesson glossary, `examples[0].problem`), a null side is 0, a node returns 1 + max(left, right) (frame `say`), time O(n), stack O(h) (`lesson.template`). The nodes 20 and 15 in the closing path are declared against `trace:preset.value.values`.

## Dropped
None. No web claims were made. The anchor "Return 1 + the deeper side" is not quoted as a rule cue (the "+" cannot be spoken to match it); the narration says "1 plus max of ...".
