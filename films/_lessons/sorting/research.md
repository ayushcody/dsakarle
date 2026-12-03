# Research: sorting (lesson film)

Data: `data/lesson.json` and `data/{insertion,bubble,selection,merge,quick,heap}/trace.json`.
Main track is `insertion` (`sorting/insertion-sort`, preset `nums = [5, 2, 4, 6, 1, 3]`). It is not the first track in the lesson's list
(that is bubble sort), but the lesson's hook, shape scene and first mental-model paragraph are all insertion sort, so the film follows them.
Every number is checked by `node films/_kit/check-storyboard.mjs films/_lessons/sorting`; numbers not in trace frames are declared in `numbers_ok` with a `from` path.

## Everything is already made by the site (no outside source needed)
| Narration | Source in the site |
|---|---|
| Ten cards; a million scores; about n times n over 4 moves, roughly 250 billion; over four minutes | `hook.question`, `hook.paragraphs[1]` |
| Split, sort halves, merge; about 20 levels; n log n, around 20 million; gap between n squared and n log n | `hook.aha` |
| Real code: call the language's sort; quick sort's partition powers k-th largest; merge's step powers counting inversions | `template.notes[9]`, `template.notes[6]` |
| Where sorting shows up (order, side by side, search many times) | `recognise.useWhen` |
| Hand of cards (insertion); two stacks of papers (merge); "Sorting gets cheaper when you split the job" | `mentalModel.metaphor`, `mentalModel.click` |
| The picture: sorted hand 2, 4, 7, 9, key 5, pointer j, 3 not placed | `shape.scene`, `shape.callouts` |
| Other tracks' one-liners | track labels and trace `anchors` of bubble, selection, merge, quick, heap |
| Reach for / not this (top k -> heap; tiny range 0, 1, 2 -> counting) | `recognise.notWhen[0..1]` |
| Trap: sorted array + last-number pivot peels off one number, O(n squared); random pivot fixes it; Java subtraction overflow | `template.notes[3]`, `[4]`, `[7]` |
| Cost: insertion, merge, quick, with space | `template.notes[0..2]`, `template.time/space` |
| Self-test: why no comparison sort beats n log n | `conceptQuiz[3]`, `template.notes[5]` |

## Claims the site does not make
None.

## Dropped
- Historical claims, "most used algorithm" claims: none made.
- Listing the 'no comparison sort beats n log n' reason in the cost beat (cut for length; it stays as the recap self-test).
