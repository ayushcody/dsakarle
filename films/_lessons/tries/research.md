# Research: tries (lesson film)

Data: `data/lesson.json` and `data/{insert,autocomplete,word-or-prefix}/trace.json`. Main track `insert` (`tries/insert`, cat, car, card, dog; 43 frames). `autocomplete` and `word-or-prefix` are two presets of `tries/prefix-search`, which is filmed once as the short `tries/prefix-search` (same data as `autocomplete`). Checker: PASS (warning: s03c skips frames 20-41 of insert, an honest fast-forward).

## Made by the site
| Narration | Source |
|---|---|
| Keyboard suggests cardigan for car; hash map files car/card/cardigan in unrelated buckets; shared path | `hook` |
| Hiking trail, signposts, ring; "a trie is a tree of letters" | `mentalModel` |
| Shape scene and callouts (root, shared c and a, ring on car) | `shape` |
| Recognise: starts with / autocomplete; exact lookup -> hash set, less memory | `recognise.useWhen/notWhen` |
| Trap: ring on ca missing, search false; marker not optional | `template.notes[1]`, word-or-prefix frames 5-6 |
| Cost: per-letter touches, O(L); node container is the space price | `template.notes[0]`, `[3]`, `template.time/space` |
| Self-test | `conceptQuiz[0]` |

## Outside claims (s01b)
| Claim | Status | Sources |
|---|---|---|
| Tries suit autocomplete, spell checking and IP routing | Verified (search results only; hedged "can use them too"). | https://en.wikipedia.org/wiki/Trie , https://iq.opengenus.org/applications-of-trie |
| Routers use tries, often compressed ones, to find the most specific matching route | Verified in modest form (binary/radix/compressed tries for longest-prefix match; Linux FIB uses an LC-trie per one source). Hedged with "often"; no claim about every router or OS. | https://en.wikipedia.org/wiki/Trie , https://brilliant.org/wiki/tries/ , https://dev.to/onedev/what-is-a-trie-the-data-structure-behind-autocomplete-i99 |

## Dropped
- History and pronunciation of "trie" (Fredkin 1960; "tree" vs "try"): sources agree on Fredkin and 1960 but the site already says "try", so it is left out to avoid contradiction.
- "Every major OS uses a trie for IP routing": could not be verified, not said.
- Specific dictionary or memory-size statistics: not checked.

## Method note
Only WebSearch result summaries were available (WebFetch not used); open the URLs once before Gate 1 sign-off.
