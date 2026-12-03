# Research: tries/prefix-search (short)

Data: `data/trace.json` (11 frames, 0-10; preset 0, `startsWith("car")` / autocomplete, result car, card). Identical to the lesson's `autocomplete` track. The lesson's `word-or-prefix` track (preset 1, search "ca") uses the same tracer; it is filmed inside the lesson film (traps beat), and this short is the one film for the tracer.
Predict at frame 6 (`is-word`): is car a stored word or only a prefix? Answer told in s03a.
Numbers (three letters, three steps, two nodes) come from frames 6 and 10 (gauge, `say`). Checker PASS.

## Made by the site
| Narration | Source |
|---|---|
| Follow letters from the root, collect words below depth-first | trace `anchors`, frame `say` |
| Cost = prefix length plus matches, not dictionary size | lesson `hook.aha`, `mentalModel.glossary` (autocomplete) |
| Keyboard suggesting card for car | lesson `hook.question` |

## Outside claims
None. Verified: none needed. Dropped: none.
