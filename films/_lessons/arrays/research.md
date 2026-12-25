# Research: arrays (lesson film)
Data: `data/lesson.json` and `data/{access,insert,delete,search}/trace.json`; main track `access`. Every number is checked by `node films/_kit/check-storyboard.mjs films/_lessons/arrays`; non-trace numbers are declared in `numbers_ok` with a source path.

## Already made by the site
Hook (10,000 songs, 7,342), aha (start + number x size), locker metaphor, shape scene callouts, recognise use/not lists, index-from-0 trap (`mentalModel.glossary[0]`), shift-from-the-back trap (`conceptQuiz[3]`), costs (`template.notes`), self-test (`conceptQuiz[2]`).

## Claims verified on the web (search results only; WebFetch not used, open URLs once before sign-off)
| Claim | Beat | Status | Sources |
|---|---|---|---|
| Python lists and C++ vectors are arrays underneath; when full, the language usually copies into a bigger block | s01c | Verified, hedged ("usually"); growth factor not claimed | https://en.wikipedia.org/wiki/Dynamic_array · https://runestone.academy/ns/books/published/cpp4python/CollectionData/Vectors.html · https://hackernoon.com/cpython-lists-explained-like-youre-the-interpreter |
| Side-by-side boxes let a processor often read neighbours quickly (cache locality) | s01c | Verified, hedged ("often") | https://www.geeksforgeeks.org/?p=984138 · https://courses.cs.washington.edu/courses/cse373/14wi/lecture24.pdf · https://dev.to/md_enayeturrahman_2560e3/arrays-memory-demystified-3d4o |

## Dropped
- "Traversal about ten times faster than a linked list": single anecdotal blog figure.
- Any "phones really store songs in an array" claim: unverified, the hook is framed as a clue, not a fact about a real app.
