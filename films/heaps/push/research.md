# Research: heaps/push (algorithm short)

All numbers come from `data/trace.json` (preset `values = [5, 3, 8, 6, 2, 4]`, result array `[2, 3, 4, 6, 5, 8]`), checked by `node films/_kit/check-storyboard.mjs films/heaps/push`.
Rule names are the trace's `anchors`. The rule "Is it smaller than its parent, at (i − 1) / 2?" is not given a rule cue: the checker compares the cue text to the anchor symbol for symbol, and that text is not natural to say aloud. It is paraphrased ("if its parent is bigger") instead.

## Already made by the site (no outside source needed)
- Climb while the parent is bigger, smallest at the root, push costs O(log n): lesson `template.time`, `mentalModel.click`, glossary "sift up".
- "A heap is not sorted, only the root is promised": `template.notes[5]`, glossary "heap property".
- "Each push climbs one path": `mentalModel.click` ("a walk along one path").

## Claims the site does not make
None. Dropped: nothing needed.

## Method note
WebFetch was not used; verification used WebSearch result pages and summaries only. A reviewer with open network access should open the URLs once before Gate 1 is signed off.

## Cost card

`cost` = time O(log n) per push, space O(1) extra. Source: narration; heaps template.time/space (O(1) extra per repair).
