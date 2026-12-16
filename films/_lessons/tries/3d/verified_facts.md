# Tries film ("The Signpost Trail"): verified facts

Every number on screen comes from `data/<track>/trace.json`, `content/topics/tries.json` or `code/examples.py`
(asserts; run it to regenerate `code/examples.json` and `scenes/data.js`). No claim goes beyond the site's lesson.

| # | Claim (beat) | Where it comes from | Status |
|---|---|---|---|
| 1 | Typing "car" suggests car, card, cardigan (s01a) | lesson hook; examples.py hook (prefix filter of the hook list) | site + asserted |
| 2 | A hash map files car, card, cardigan in unrelated buckets (s01c); on screen a toy polynomial hash (×31, mod 8) puts them in buckets 4, 7, 2 | lesson hook.paragraphs[0]; examples.py hook (polynomial ×31, then mod 8) | site + asserted |
| 3 | Tree: one root, children below, reach any node by walking down; prefixes of card are c, ca, car (s02) | lesson glossary (prefix); examples.py tools | site + asserted |
| 4 | Signpost metaphor, ring = a word ends here; cat, car, card share c and a (s03) | lesson mentalModel.metaphor / click | site |
| 5 | "trie" said like "try"; letter lives on the edge; root has no letters; every node is one prefix; double ring = end-of-word marker (s03d, s04) | lesson mentalModel.glossary | site |
| 6 | Insert cat, car, card, dog: nodes after each word 4, 5, 6, 9; 13 letters, 8 new nodes, 5 letters reused; predict at frame 11 "Yes: reuse it" (s05) | data/insert/trace.json re-run in examples.py | asserted |
| 7 | 23-word list, 52 nodes; c, a, r reached in 3 steps; 7 words under car (car, card, cardigan, cargo, carpet, carrot, cart); 15 nodes below car including it (s06, s07a) | examples.py sig (real trie build + DFS) | asserted |
| 8 | Scan checks all 23 words; 7 hits (s07a) | examples.py sig.scan, scan_hits | asserted |
| 9 | Reaching a prefix costs O(L), insert and search one node per letter; listing visits each node below (s06d, s07b) | lesson template.time, notes[0], notes[6] | site |
| 10 | Autocomplete "car": 3 steps, then 2 nodes visited, words car, card (s08a) | data/autocomplete/trace.json re-run | asserted |
| 11 | Trap 1: search "ca" walks c, a; no marker, so false; startsWith only needs the path (s09a) | data/word-or-prefix/trace.json (found false); lesson notes[1] | asserted + site |
| 12 | Trap 2: array of 26 per node, 9 nodes → 234 slots, 8 used (one per edge) (s09b) | examples.py memory; lesson notes[3] | asserted + site |
| 13 | Trap 3: exact-only lookups → hash set, one step on average, far less memory; on screen the 4 words in 8 toy buckets (cat 6, car 4, card 7, dog 4) (s09c) | lesson recognise.notWhen[0], quiz[1]; examples.py hashset | site + asserted |
| 14 | Reach for it: Implement Trie, Design Add and Search Words, Longest Common Prefix, autocomplete; not this: exact words only, a handful of words, words sharing almost nothing with tight memory (s10) | lesson examples titles; recognise.useWhen / notWhen | site |
| 15 | Self-test: insert cat then car → 5 nodes counting the root (s11d) | lesson conceptQuiz[0]; examples.py selftest | site + asserted |

## Corrections and choices made against the source material
- The series plan listed the self-test answer as a node count; the film uses the lesson's own conceptQuiz[0] (cat, car → 5), checked by a real insert.
- The toy hash buckets in s01 and s09 are illustrative (polynomial ×31, then mod 8), labelled as buckets only; no claim is made about any real hash function.
- "Design Add and Search Words Data Structure" is shortened to "Design Add and Search Words" in the narration and on screen.
- The older flat storyboard (`../storyboard.json`) and `../research.md` are not used for any narrated claim.
