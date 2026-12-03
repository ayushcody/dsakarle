# Research: stacks/push-pop (short)

Data: `data/trace.json` (preset: push 3, push 7, pop, peek, push 1, pop, pop, pop; result 7, 3, 1, 3, nothing). Checked with `node films/_kit/check-storyboard.mjs films/stacks/push-pop`.

## Already made by the site (no outside source needed)
| Narration | Source |
|---|---|
| Only the top can be touched; push, pop, peek rules | trace `anchors`, frame `say` text |
| Last in, first out; underflow means nothing to remove | `lesson.mentalModel.glossary` |
| Push, pop and peek each take O(1) | `lesson.mentalModel.definition` |

## Claims the site does not make
None. Nothing was added that needs an outside source.

## Dropped
Nothing.
