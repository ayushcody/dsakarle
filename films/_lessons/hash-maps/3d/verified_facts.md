# Hash Maps & Sets (cinematic lesson film): verified facts

Every number on screen comes from `data/<track>/trace.json` (the site's tracers, copied unchanged by `code/make_traces.py`
into `scenes/traces.js`) or from `code/examples.py` → `code/examples.json` → `scenes/data.js` (run `python3 code/examples.py`;
it asserts its own results).

| Claim in the film | Beat | Source | Status |
|---|---|---|---|
| The library holds 1,000,000 books | s01a | `content/topics/hash-maps.json` hook.question | ✅ site |
| 10,000 shelves × 100 books = 1,000,000 | s01, s03a | `examples.py` (asserted); our world, not a claim about real libraries | ✅ code |
| Checking shelf after shelf could mean a million looks | s01a, s06a | hook.paragraphs | ✅ site |
| Locker 7,342 (callback to the arrays film's hook song 7,342 of 10,000) | s02a | `content/topics/arrays.json` hook.question; arrays mentalModel (lockers numbered from 0, same width) | ✅ site |
| The "little arithmetic": multiply by 31 and add each letter's code, keep the remainder after dividing by 10,000. The window shows the real running values (84, 2,708, … 6,404) | s02b, s03a | Java documents `String.hashCode()` as `s[0]*31^(n-1) + … + s[n-1]` (https://docs.oracle.com/javase/8/docs/api/java/lang/String.html); `examples.py` `shelf_steps` | ✅ code + primary doc |
| "Kite Journey" → 2,607 twice; "The Monsoon Map" → 6,404; "Lantern Songs" and "Festival Poems" both → 2,388 | s02b, s03 | `examples.py` (asserted) | ✅ code |
| The same key always gives the same number (hash functions are deterministic) | s02b | lesson glossary "hash function"; Python glossary: a hashable object's hash "never changes during its lifetime" (https://docs.python.org/3/glossary.html) | ✅ |
| Click sentence: "A hash function turns a key into a bucket number, so you only ever search one small bucket, never the whole collection." | s03c | mentalModel.click (verbatim) | ✅ site |
| key, value, hash function, bucket, collision, chaining; key % 5; five buckets 0 to 4 | s04a | mentalModel.glossary; `shape` (buckets 6:d / 12:a, 17:c / 8:b; hashing 8 → bucket 3) | ✅ site |
| put 12 a → 2, put 8 b → 3, put 17 c → 2 (chained after 12), put 12 d replaces a, get 17 → c, get 22 → nothing; entries 0→3 | s05 | `data/put-get/trace.json` frames 0–18; predict on frame 5 (tag collision: "Chain it after 12" / "Overwrite 12") | ✅ trace |
| Lookup is O(1) on average and O(n) in the worst case (many keys in one bucket) | s06 | `mentalModel.definition`, `template.notes`; Java HashMap: "constant-time performance … assuming the hash function disperses the elements properly among the buckets" (https://docs.oracle.com/javase/8/docs/api/java/util/HashMap.html) | ✅ site + primary doc |
| Real hash maps add buckets as they fill and spread the keys out again | s06b | glossary "load factor"; Java HashMap rehashes to about twice the buckets when entries exceed load factor × capacity (same page) | ✅ |
| Keys 2 7 12 17 22 27 all land in bucket 2 of 5; with 11 buckets they go to 2 7 1 6 0 5 | s06b | `examples.py` (asserted). 11 is our picture's choice, not a library's rule | ✅ code |
| Two Sum: nums 8 3 2 4 6, target 9; stored 8:0 3:1 2:2 4:3; at 6, need 3 seen at index 1 → [1, 4] | s07 | `data/two-sum/trace.json` frames 0–16; lesson example 1 | ✅ trace |
| 1,000 prices: every pair = 499,500 checks; the map = 1,000 lookups | s07c | `examples.py` (n(n−1)/2 for n = 1,000, asserted) | ✅ code |
| Iterating our table gives 12, 17, 8 (not sorted); hash maps don't promise order (Java HashMap makes "no guarantees as to the order") | s08a | `examples.py` `ITER`; recognise.notWhen; HashMap docs | ✅ |
| Python won't let a list be a dict key: mutable containers such as lists aren't hashable | s08a | Python glossary "hashable" (https://docs.python.org/3/glossary.html) | ✅ primary doc |
| "River Tales" → 4,377; "River Tale" → 8,202 | s08a | `examples.py` (asserted) | ✅ code |
| Store-before-check on 5 1 3 4, target 10 returns [0, 0] (5 pairs with itself); check-first finds no pair | s08b | conceptQuiz Q5 example; `examples.py` (asserted) | ✅ site + code |
| Spot it: Two Sum, Valid Anagram, Longest Consecutive Sequence; not: keys in order, ranges, keys a to z | s09a | `examples` titles; `recognise.useWhen` / `notWhen` | ✅ site |
| Self-test: key 6 → 6 % 5 = 1, bucket 1 | s10 | lesson `shape` (key 6 sits in bucket 1); `examples.py` | ✅ site + code |

## Corrected or dropped
- The older flat storyboard (`../storyboard.json`) said "Python's dict and set are built on hash tables" from search summaries only. The film doesn't need it, so it is dropped.
- The shelf-number machine is presented as "a few sums with the letters", not as Java's exact hash (Java uses 32-bit overflow; we keep the remainder after each step, which gives the same result as taking the exact polynomial mod 10,000).
