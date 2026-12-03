# Research: vectors (lesson film)

Data: `data/lesson.json` and `data/{push,pop}/trace.json`. Main track `push` (`vectors/push-back`, preset nums [7, 3, 5, 8, 9, 2], capacity 4, 4 copies). Pop is mentioned in one sentence, no frames shown.

## Said by the site already (no outside source)
Hook, aha, family-in-a-flat metaphor, size/capacity picture, recognise lists, traps (iterator invalidation, +1 growth is about n squared over 2), cost lines, self-test (conceptQuiz[2]): all from lesson.json (`hook`, `mentalModel`, `shape`, `recognise`, `template.notes`, `conceptQuiz`).
"Python list, C++ vector, Java ArrayList are dynamic arrays": `mentalModel.definition`.

## Checked on the web
| Claim | Status | Sources |
|---|---|---|
| Doubling gives amortised O(1) appends; any constant factor above 1 works | Verified | Wikipedia, "Dynamic array" (growth factors, amortised cost): https://en.wikipedia.org/wiki/Dynamic_array · CMU 15-451 lecture 7 notes (doubling, amortised O(1)): https://www.cs.cmu.edu/~15451-s25/notes/lecture07.pdf |
| Java ArrayList and MSVC grow by about 1.5, CPython list by about 1.125 (not narrated in the film) | Verified via search snippet only; left out of the narration | Wikipedia "Dynamic array" |

## Dropped
- Specific growth factors per library: not said in the film (site hedges them; I avoided repeating them).
- Any real-world use beyond the three named libraries: none needed.

## Method note
Only WebSearch snippets were available (no page fetch); open the URLs once before sign-off.
