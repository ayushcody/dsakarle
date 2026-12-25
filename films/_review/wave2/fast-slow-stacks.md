# Wave 2: fast-slow-stacks

All films below: checker PASS, build OK (no text-size failures).

| Film | Checker / est. | Build | Page content added | Narration fixes |
|---|---|---|---|---|
| _lessons/fast-and-slow-pointers | PASS, 4:49 | OK | Hero hook + 3 lines; idea (4 lines); real uses (3); tortoise/hare (3); recognise (Reach for it x3, "Not this" hand label, x2); traps (4); cost (4); recap (5). s02b keeps its lesson picture still. | 0 (scan had none) |
| _lessons/stacks | PASS, 4:48 | OK | Hero hook + 3 lines; what undo needs (3); where stacks hide (2); plates (3); recognise (x3, label, x2); traps (4); cost (4); recap (4). s02b keeps its picture still. | 0 |
| fast-and-slow-pointers/cycle | PASS, 1:50 | OK | n/a | 0 |
| fast-and-slow-pointers/cycle-start | PASS, 1:52 | OK | n/a | 1 (build failure: two cues "Next lap" in s02b; second now "One more lap", f10 cue updated) |
| fast-and-slow-pointers/middle | PASS, 1:36 | OK | n/a | 0 |
| stacks/largest-rectangle | PASS, 1:59 | OK | n/a | 1 ("height-0 sentinel" now "sentinel of height 0" in beat s01a narration; `rule_spoken.flush` added) |
| stacks/next-greater | PASS, 1:58 | OK | n/a | 0 |
| stacks/push-pop | PASS, 1:52 | OK | n/a | 0 |
| stacks/valid-parentheses | PASS, 1:44 | OK | n/a | 0 |

Stills (light theme, scratchpad): 
- /tmp/claude-0/-home-user/fb6bdca6-7eda-5d44-93d8-893c1deae47e/scratchpad/st-stacks/light-22_2.png (hero hook)
- /tmp/claude-0/-home-user/fb6bdca6-7eda-5d44-93d8-893c1deae47e/scratchpad/st-fast-and-slow-pointers/light-217_8.png (recognise, two groups)
- /tmp/claude-0/-home-user/fb6bdca6-7eda-5d44-93d8-893c1deae47e/scratchpad/st-stacks/light-234_7.png (traps)

Problems / notes
- Kit gap: the `cost` bar (plan.costs) is drawn only inside the stage block of film-runtime.js, so it never shows in a page-layout cost scene. The plan still holds it (cue "cost"); I put "Time: O(n)" / "Space: O(1)" style lines on the page instead. Fix would be in film-runtime.js (render costs for page segments too).
- Traps are text lines: no trace in these lessons contains a failing state (the push-pop underflow frame 11 is already shown in s03c, and a trap scene is a page scene), so no stage frames were used.
- Page "Not this" group is a hand line label within one page, not a separate title.
