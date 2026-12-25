# Dynamic Arrays (vectors): verified facts

Every number on screen comes from `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (run `python3 code/examples.py`;
it asserts its own results and re-checks the site's traces `../data/push/trace.json` and `../data/pop/trace.json`).

| Claim in the film | Source | Status |
|---|---|---|
| Push track preset: nums 7 3 5 8 9 2 into capacity 4 -> capacity 8, 4 copies; 9 is the push that grows; "that push cost 5 steps" | `data/push/trace.json` (frames 0-19, result), re-run in `examples.py` | ✅ |
| Predict pause on frame 9: "Size 4, capacity 4. Push 9: what happens?" -> grow to 8, copy, write | `trace.json` predicts[1] | ✅ |
| 6 pushes, 4 copies, under 2 x 6 = 12 | trace frame 19 | ✅ |
| The page's picture: data = 7 3 9 4 _ _ _ _, size 4, capacity 8, "next push lands here" | `content/topics/vectors.json` shape + callouts | ✅ |
| Story: 16 people from a 4-room flat, doubling: moves at the 5th (carry 4) and 9th (carry 8), 12 boxes, under 2n = 32; 14 of 16 pushes copy nothing | `examples.json` dbl, cheap | ✅ |
| +1 growth from 4 rooms, 16 people: 4 + 5 + ... + 15 = 114 copies | `examples.json` add1 | ✅ |
| 1,000 pushes from capacity 1: +1 copies 999 x 1000 / 2 = 499,500 ("almost half a million"); doubling copies 1 + 2 + ... + 512 = 1,023 ("about a thousand") | `examples.json` big | ✅ |
| Self-test: 9 pushes from capacity 1: copies 1 + 2 + 4 + 8 = 15, under 18; capacity ends at 16 | `examples.json` selftest; consistent with the site's concept quiz (8 pushes -> 7, "the ninth push would copy 8 more") | ✅ |
| Pop track: 9 numbers in 16 slots, pop 6; shrinks to 8 at size 4 = 16 / 4, copying 4; the popped value stays in its slot | `data/pop/trace.json`; film says "in the Stage's version" because real std::vector / ArrayList don't shrink on their own (lesson notes) | ✅ |
| Doubling (any constant growth factor) gives amortised constant-time append; fixed-amount growth makes append linear (n² total) | Wikipedia "Dynamic array" (geometric expansion, amortized constant time; arithmetic growth Θ(n) per append) | ✅ |
| C++ `std::vector`, Java `ArrayList` and Python's `list` are dynamic arrays | Wikipedia "Dynamic array" (language support section) | ✅ |
| After a reallocation, all iterators and references into the old block are invalidated (the "old address" trap) | cppreference `std::vector::push_back` ("If after the operation the new size() is greater than old capacity() a reallocation takes place, in which case all iterators ... and all references to the elements are invalidated"); complexity "Amortized constant" | ✅ |
| Examples sorted in "Spot it": Concatenation of Array, Min Stack, Insert Delete GetRandom O(1); "not this": middle inserts, lookups by name, exact fixed size | `content/topics/vectors.json` examples, recognise.notWhen | ✅ |

Dropped: per-library growth factors (1.5, 1.125); the site hedges them, the film doesn't need them.
