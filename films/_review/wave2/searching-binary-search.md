# Wave 2: searching-binary-search

| Film | Checker | Est. length | Build | Page content | Narration fixes |
|---|---|---|---|---|---|
| _lessons/searching | PASS | 4:48 | OK | all 5 page scenes (s01a-c, s02a, s02b still, s04a, s05a, s06a, s07a): hero hook + lines, storage trio, book-in-house lines, recognise group, traps, cost lines, recap + self-test hand line | 0 (already clean) |
| _lessons/binary-search | PASS | 4:53 | OK | s01a-c, s02a, s02b still, s04a, s05a, s05b, s06a, s07a | 1 ("C++" to "C plus plus", s05a) |
| searching/rotated-min, rotated-search | PASS | 1:57 each | OK | n/a | 0 (scanned, clean) |
| binary-search/classic, first-true | PASS | 1:52 / 1:58 | OK | n/a | 0 (scanned, clean) |

Still-callout cues: s02b in both lessons renamed cues to the callout target names (cell:1, cell:4, cell:6, cell:2, ptr:mid/lo) so callouts write on at their spoken words.

Problems
- The `cost` cue only draws the cost card on stage-layout beats (film-runtime.js draws plan.costs inside the stage fx). On page-layout cost beats (s06a) no card appears; I show the cost as page lines instead. Kit gap, not fixed.
- Shape-scene callouts in searching s02b overlap slightly ("check the middle" over "the drop"); comes from lesson.shape.callouts positions.
- No trace holds a failing state (duplicates, overflow, off-by-one), so traps are text lines.

Stills worth showing (rebuild with build-stills --at): searching video at 210 s (recognise), 262 s (cost lines); binary-search video at 112 s (picture), 230 s (trap). Scratch copies in the session scratchpad: s1/light-210.png, s1/light-262.png, b1/light-112.png, b1/light-230.png.
