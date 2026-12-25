# Research: linked-lists/merge-sorted (algorithm short)

All numbers in the narration come from `data/trace.json` (preset `a = [1, 3, 5]`, `b = [2, 4, 6]`, result `[1, 2, 3, 4, 5, 6]`) or from a `numbers_ok` entry
that names its source path; checked by `node films/_kit/check-storyboard.mjs films/linked-lists/merge-sorted`.
O(m + n) time and O(1) space: `examples[1]`. 'No node is copied, only links change': `examples[1].problem` ('splicing together the nodes').

## Claims the site does not already make
None. Every claim comes from the site (`content/topics/linked-lists.json`: `examples[1]`) or from the trace's own `say` text.

## Dropped / not used
- Real-world uses (LRU cache, Linux kernel lists) live in the lesson film, not in this short.

## Method note
No web research was needed for this short.
