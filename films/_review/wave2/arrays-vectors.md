# Wave 2: arrays-vectors

| Film | Checker | Est. length | Build | Page content added | Narration fixes |
|---|---|---|---|---|---|
| _lessons/arrays | PASS | 4:55 | OK | hero hook + 3 lines; clue (3 lines); everywhere (2); locker model (3, hand click line); picture callouts via cues 3/1/4; recognise (reach / not this, 4 lines); traps (3, hand fix); cost (2); recap (3 incl. self-test) | 0 |
| _lessons/vectors | PASS | 4:53 | OK | hero hook + 2 lines; move-to-bigger-block (4); everywhere (3); family-flat model (3, hand click line); picture callouts via cues 1/size/6; recognise (5); traps (4, 2 hand); cost (3); recap (3) | 1 ("ArrayList" -> "array list") |
| arrays/access, delete, insert, linear-search | unchanged | | | none (shorts) | 0, already speakable |
| vectors/push-back, pop-back | unchanged | | | none (shorts) | 0, already speakable |

Notes
- arrays lesson: scene s04 held three tracks (insert, delete, search), which build-film rejects. Split into s04, s04b, s04c (one track each); only s04 carries the chapter.
- Traps have no real failing frames in any arrays or vectors trace (no error-role frames), so traps are text lines.
- The cost bar is drawn only on the stage layer (film-runtime.js), so a `cost` cue / `cost: true` on a page beat shows nothing. Cost beats use lines instead; I removed the unused cost cues.
- Shape-scene callouts are matched by cue named after the target tail (cell:3 -> "3", ptr:size -> "size"), so I renamed the s02b cues.

Stills (light, at end of beat), in /tmp/claude-0/-home-user/fb6bdca6-7eda-5d44-93d8-893c1deae47e/scratchpad/:
- sa/light-17.png (arrays hook)
- sv/light-108.png (vectors picture with callouts)
- sv/light-265.png (vectors cost, hand line)
