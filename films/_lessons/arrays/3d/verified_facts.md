# Arrays film: verified facts

Every number on screen comes from `code/examples.py` → `code/examples.json` → `scenes/data.js`. The script reads the site's own
tracer frames (`../data/{access,insert,delete,search}/trace.json`) and re-derives every value, asserting that they agree.

| Claim in the film | Source | Status |
|---|---|---|
| nums = 7 3 9 4 1, base address 1000, 4 bytes per box; index 3 → 1000 + 3 × 4 = 1012 → holds 4 | `data/access/trace.json` (frames 0–3, predict 1012); asserted in `examples.py` | ✅ |
| Predict options 1003 / 1012 / 1016, answer 1012 | `data/access/trace.json` frame 1 `predict` | ✅ |
| Insert 8 at index 2: 7 slots, 5 used; 1 (4→5), 4 (3→4), 9 (2→3) move, then 8 is written; 3 moved; 6 / 7 in use | `data/insert/trace.json` (gauge max 7, shift frames j = 5, 4, 3); asserted | ✅ |
| Shift from the back, because copying from the front overwrites a number before it has moved | `content/topics/arrays.json` conceptQuiz[3] | ✅ |
| Delete index 1: 9, 4, 1 slide left; 3 moves; size 5 → 4 | `data/delete/trace.json`; asserted | ✅ |
| Search for 4 from index 0: stops at index 3 after 4 checks | `data/search/trace.json` (gauge "Slots checked" ends at 4); asserted | ✅ |
| Address = base + index × size; one multiply and one add for any index | lesson `hook.aha`, `mentalModel`; Wikipedia, Array (data structure): "the element with index i has the address 2000 + (i × 4)"; B + c·i | ✅ |
| The first element has index 0 (C, Java, Python…) | Wikipedia, Array (data structure); lesson glossary "index" | ✅ |
| Memory is a long row of locations, each with its own address (most computers address single bytes) | Wikipedia, Memory address: "Most modern computers are byte-addressable" | ✅ (film says "plots", "one small piece of data") |
| Given an address, memory reaches near and far locations in about the same time | Wikipedia, Random-access memory: read or written "in almost the same amount of time irrespective of the physical location" | ✅ |
| Reading/writing by index O(1); insert/delete in the middle O(n); search by value O(n); inserting at the end moves nothing | lesson `template.notes`; Wikipedia (Θ(n) insert/delete at an arbitrary position) | ✅ |
| Insert at the front of 100 numbers moves all 100 | lesson conceptQuiz[2]; `examples.json.frontInsert` | ✅ |
| Python raises IndexError for an index out of range | Python docs, Built-in Exceptions: IndexError "Raised when a sequence subscript is out of range" | ✅ |
| C does not check array bounds (out-of-bounds access is undefined behaviour) | SEI CERT C ARR30-C; C standard (WG14) | ✅ (film: "C doesn't check at all, and you read whatever sits next door", the common outcome) |
| 10,000 songs / song 7,342 / the first 7,341 | lesson `hook.question` | ✅ (framed conditionally: "if the songs sit in one unbroken row…"; no claim about how a real phone stores songs) |
| Counting to locker 7,342 passes 7,342 lockers; the formula is 1 jump | `examples.json.corridor` | ✅ |
| Self-test: base 1000, 4 bytes, index 4 → 1016, holds 1 | `examples.json.selftest` (asserted); same as access preset | ✅ |
| Examples: Remove Element, Move Zeroes, Rotate Array; not-this: linked lists, hash maps, prefix sums | lesson `examples`, `recognise.notWhen` | ✅ |

Corrected from the source: the insert trace's frame 0 draws 6 cells (`cells` has one spare) while its text and gauge say
7 slots; the film draws 7 slots, as the text and gauge do.
