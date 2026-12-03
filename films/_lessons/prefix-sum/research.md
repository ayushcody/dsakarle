# Research: prefix-sum (lesson film)

Data: `data/lesson.json` and `data/{range-sum,subarray-sum-k}/trace.json`. Main track `range-sum` (preset `nums = [3, -1, 4, 1, 5, 9]`, prefix `[0, 3, 2, 6, 7, 12, 21]`, answers `[10, 2, 15]`).
The second track (`subarray-sum-k`) gets one beat with no frames (s03c); its result 4 is resolved by `numbers_ok` from `subarray-sum-k:result`.
Numbers not in trace frames are declared per beat with `from` paths into lesson.json / traces and verified by `node films/_kit/check-storyboard.mjs films/_lessons/prefix-sum`.

## Already made by the site
| Narration | Source |
|---|---|
| Steps app, days 3–20, 18 additions, re-adding; running total in advance | `hook.question`, `hook.paragraphs` |
| End total contains everything before; subtract the total before; one subtraction for 18 or 18,000 days | `hook.aha` |
| Odometer metaphor and click sentence | `mentalModel.metaphor`, `mentalModel.click` |
| Picture: nums, prefix of 7 cells, 12 − 2 = 10 | `shape.scene`, `shape.callouts` |
| Subarray sum k with a map counts stretches, works with negatives; four stretches | track label, `examples[1]`, trace result |
| Use when / not when (array changes, max/min can't be subtracted) | `recognise.useWhen/notWhen` |
| Traps: prefix[r] off-by-one; 32-bit overflow | `template.notes[2]`, `template.notes[5]` |
| Cost: O(n) build, O(1) query, O(n) space; n + q vs n · q; two lookups and a subtraction | `template.time/space`, `template.notes[0]`, `conceptQuiz[2]` |
| Self-test: what the extra 0 buys | `conceptQuiz[3]` |
| "The more questions, the better" | follows from n + q vs n · q (hedged by wording) |
| "Two dimensions" and hash-map extension | `mentalModel.definition` |

## Claims the site does not make (verified on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | The two-dimensional version is called a summed-area table or integral image. | s01c | Verified. The site links the Wikipedia summed-area table page in `resources`. | https://en.wikipedia.org/wiki/Summed-area_table |
| 2 | The Viola-Jones face detector used the integral image to compute rectangle sums in constant time. | s01c | Verified: the paper calls it the "Integral Image" and says Haar-like features can be computed at any scale or location in constant time. Narration says "face detector", wording the paper's object detection as the well-known face detection use. | https://www.cs.princeton.edu/courses/archive/fall07/cos429/readings/ViolaJonesIJCV2004.pdf · https://www.cs.washington.edu/education/courses/cse576/18sp/notes/violajones.pdf |
| 3 | Prefix sums + hash map count stretches summing to k in one pass. | s01c, s03c | Verified (matches the site's own example). | https://johnkavanagh.co.uk/articles/prefix-sums-and-hash-maps-solving-subarray-sum-equals-k/ · https://www.baeldung.com/cs/subarrays-with-given-sum |

## Dropped
- Parallel-algorithms uses of prefix sums (scan): not checked, not said.
- History of who invented prefix sums: no source checked, not said.
- Summed-area table origin (Crow 1984, texture mapping): found but left out for length.

## Method note
WebSearch result summaries only (WebFetch not used). Open the URLs once before sign-off.
