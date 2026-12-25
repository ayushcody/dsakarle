# Research: stacks/valid-parentheses (short)

Data: `data/trace.json` (preset `{[()]}()`, result true). Checked with `node films/_kit/check-storyboard.mjs films/stacks/valid-parentheses`.

## Already made by the site (no outside source needed)
| Narration | Source |
|---|---|
| Push openers, compare closers with the top, pop on a match, empty at the end | trace `anchors`, frame `say`; lesson `examples[0].approach` |
| Counting brackets fails on ([)]: counts balance but the closer meets the wrong opener | lesson `conceptQuiz[1]` |
| One pass is O(n) | lesson `template.time`, `template.notes[0]` |

## Claims the site does not make
None.

## Dropped
Nothing.
