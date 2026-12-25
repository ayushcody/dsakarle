# Research: two-pointers (lesson film)

Data: `data/lesson.json` and `data/{converging,same-direction,container}/trace.json`. Main track `converging` (`two-pointers/pair-sum`, `nums = [1, 2, 4, 6, 8, 10, 15]`, `target = 18`, result `[5, 6]`). Checked by `node films/_kit/check-storyboard.mjs films/_lessons/two-pointers`.
The page beats' numbers are declared in `numbers_ok` with a `from` path the checker resolves.

## Already made by the site
| Narration | Source |
|---|---|
| Gift card, sorted prices, 21 pairs / 4,950 pairs for a hundred, 1 + 15 = 16, "the 1 is out", n - 1 vs n²/2 | `hook.question`, `hook.paragraphs`, `hook.aha` |
| Two friends at a bookshelf; sorted order makes every move safe | `mentalModel.metaphor`, `mentalModel.click` |
| Picture: left on smallest, right on largest, window between | `shape.scene`, `shape.callouts` |
| Same-direction (dedupe) and container tracks, best area 49 | `stage.tracks`, `container` trace result |
| Use when / not when (sorted pair, palindrome ends, in place; unsorted -> hash map; rule-sized stretch -> sliding window) | `recognise.useWhen`, `recognise.notWhen` |
| Trap: unsorted input breaks the argument; sorting first costs O(n log n) and scrambles positions | `conceptQuiz[3]`, `template.notes[2]`, `recognise.notWhen[0]` |
| Cost: at most n - 1 steps, O(n); O(1) space; brute force about n²/2 | `template.notes[1]`, `template.time/space`, `hook.aha` |
| Self-test | `conceptQuiz[1]` |

## Claims the site does not make (verified on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Merging sorted lists works the same way, with a pointer in each list, advancing whichever front item is smaller." | s01c | Verified (hedge-free but modest); the site's own resource list also cites the merge algorithm. | DZone https://dzone.com/articles/the-two-pointers-technique · Mintlify two-pointers guide https://www.mintlify.com/LuchoBazz/cpp-algorithm-snippets/algorithms/techniques/two-pointers · Wikipedia "Merge algorithm" https://en.wikipedia.org/wiki/Merge_algorithm (listed in lesson resources; not fetched) |
| 2 | "Checking a palindrome means walking a pointer in from each end and comparing." | s01c | Verified; also in the site's own `examples[1]`. | interviewing.io https://interviewing.io/two-pointers-interview-questions · DZone (above) |
| 3 | "Swap them (move the wrong pointer) and you drop numbers that could still be in the answer." | s05a | Logical consequence of the site's argument (`template.notes[0]`); no outside source. | — |

## Dropped
- No real-world product uses of two pointers (e.g. specific libraries or systems): nothing checked, so not said.
- No history or naming claims.

## Method note
Searches (WebSearch, standard mode; WebFetch was not used, so only search result summaries were read). Results were tutorials and blog posts, not primary references. A reviewer with open network access should open the URLs once before Gate 1 is signed off.
