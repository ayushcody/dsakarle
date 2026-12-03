# Research: hash-maps (lesson film)

Data: `data/lesson.json` and `data/{put-get,two-sum}/trace.json`. Main track is `put-get` (preset: put 12 a, put 8 b, put 17 c, put 12 d, get 17, get 22; 19 frames, one predict pause at frame 5, tag `collision`). Two Sum is one sentence (no frames shown).
Every number is checked by `node films/_kit/check-storyboard.mjs films/_lessons/hash-maps`; numbers outside trace frames are declared in `numbers_ok` with a source path.

## Already made by the site
Library hook (1,000,000 books), aha, library metaphor and click sentence, shape scene (5 buckets, key 8 to bucket 3, chain 12 and 17), recognise use/not-when, O(1) average and O(n) worst case, long-chain trap, look-before-store trap, O(n) space, load factor and resizing (`hook`, `mentalModel`, `shape`, `recognise`, `template.time/space/notes`).

## Claims the site does not make
| # | Claim | Beat | Status | Source |
|---|---|---|---|---|
| 1 | "Python's dict and set are built on hash tables." | s01c | Verified (search results only). | freeCodeCamp, "Exploring Python internals: the dictionary": https://www.freecodecamp.org/news/exploring-python-internals-the-dictionary-a32c14e73efa/ · O'Reilly, High Performance Python ch. 4: https://www.oreilly.com/library/view/high-performance-python/9781098165956/ch04.html |

The other uses in s01c (counting, duplicates, partner lookup) are the site's own `recognise.useWhen`.

## Dropped
- Redis keyspace implemented as a hash table: search results did not confirm it. Not said.
- Caches / databases / compilers as hash-map users: not checked. Not said.

## Method note
Only WebSearch result summaries were available (WebFetch not used); a reviewer should open the URLs once before Gate 1 sign-off.
