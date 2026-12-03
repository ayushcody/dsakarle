# Research: trees/dfs-order (short)

Data: `data/trace.json` (26 frames, 0–25), preset pre-order on `[7, 2, 9, 5, 1, null, 4]`, result `[7, 2, 5, 1, 9, 4]`, one predict (frame 8, `next-visit`, answer node 1).
Frames shown: 0–25 all but the right subtree is compressed into one beat (15–23, with a fast-forward mark); every frame has a cue.

## Claims
Every claim is made by the site already: pre-order writes at call start (frame `say`, predict `why`), the call stack depth (`vars.depth`, `say`), time O(n) and space O(h) (`lesson.template.time/space`, `notes[0..1]`). Node values 2, 9, 5, 1, 4 not named in frame 0 are declared against `trace:preset.value.values`.

## Dropped
None. No web claims were made.
