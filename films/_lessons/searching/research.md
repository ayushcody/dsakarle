# Research: searching (lesson film)

Data: `data/lesson.json` and `data/{search,min}/trace.json`. Main track is `search` (`searching/rotated-search`, preset `nums = [6, 7, 8, 1, 2, 3, 4, 5]`, `target = 2`, result `4`).
Checked by `node films/_kit/check-storyboard.mjs films/_lessons/searching` (PASS). Non-trace numbers are in `numbers_ok` with `lesson:` paths.

## Already made by the site
| Narration | Source |
|---|---|
| Phone contacts vs 500 slips; "the question didn't change, the storage did" | `hook.question`, `hook.paragraphs`, `hook.aha` |
| Book-in-a-house metaphor, shelf 4 slot 12, scan/halve/jump | `mentalModel.metaphor`, `mentalModel.click` |
| Rotated list [4,5,6,7,0,1,2], lo/hi/mid, a half is always in order | `shape.scene`, `shape.callouts`, `template.notes[0]` |
| Run on [6,7,8,1,2,3,4,5], target 2, 3 rounds, found at 4 | `search` trace |
| Second track: minimum of a rotated list | `stage.tracks[1]` |
| Which search to choose, when not | `recognise.useWhen/notWhen`, `template.notes[3..6]` |
| Duplicates break O(log n) (worst case O(n)); hash O(1) only on average; unbalanced BST leans into a chain | `template.notes[1]`, `template.notes[5..6]`, `conceptQuiz` |
| Costs: scan O(n), binary O(log n), hash O(1) average with O(n) memory, balanced BST O(log n); O(1) space | `template.time/space`, `notes` |
| "Double a sorted list and binary search needs about an extra round" | follows from O(log n); hedged with "about" |

## Claims the site does not make (checked on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | Python's built-in dict is a hash table | s01c | Verified (search results; several sources agree) | Python-dev / Python-list archives via search: https://mail.python.org/archives/list/python-dev@python.org/message/I3SVNHIOBDKXCRCS7QUEG7U2DUPJMRUR · OpenDSA, "Hash Tables in Real Life": https://chalmersgu-data-structure-courses.github.io/OpenDSA/Published/ChalmersGU-DSABook/html/RealLifeHashing.html |
| 2 | Python's `bisect` module halves a sorted list (binary search for insertion points) | s01c | Verified; wording "halves a sorted list" kept loose since bisect returns insertion points | https://docs.python.org/3/library/bisect.html |
| 3 | Java's TreeMap keeps keys in order using a red-black tree (a balanced tree) | s01c | Verified (search summary of Java core API docs and course notes) | https://cs.lmu.edu/~ray/notes/redblacktrees/ · https://courses.cs.vt.edu/~cs3114/Fall09/wmcquain/Notes/T10.Maps.pdf |

## Dropped
- Any "real-world" use of rotated arrays (e.g. rotated log buffers): not verified, not said.
- LeetCode numbers (33, 81, 153): the site cites them; not spoken in the film.
- Cmd+F string search aside (`template.notes[7]`): left out for length.

## Method note
WebFetch was not used (many hosts blocked here); verification used WebSearch results and summaries only. Open the URLs once before Gate 1 sign-off.
