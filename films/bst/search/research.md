# Research: bst/search (algorithm short)

All numbers in the narration come from `data/trace.json` (see the preset and frames), checked by `node films/_kit/check-storyboard.mjs films/bst/search`.
Rule names are the trace's `anchors`, spoken as written. Complexity (O(h), about O(log n) balanced, O(n) for a chain, space O(1)) comes from the lesson's `template.time/space` and `template.notes`.
The delete-case facts (leaf cut off, one child replaced by it, two children use the in-order successor) come from `template.notes[3]`; the "smallest value on the right" reason from `conceptQuiz[2]`.

## Claims the site does not already make
None. Every sentence restates the site's own frame text, template or notes.

## Dropped
- Nothing needed dropping.

## Method note
No outside claims, so no web checks were needed for this short.

## Cost card

`cost` = time O(h), space O(1). Source: narration; bst template.time/space, examples[0].
