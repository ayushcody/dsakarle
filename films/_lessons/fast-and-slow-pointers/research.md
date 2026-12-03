# Research: fast-and-slow-pointers (lesson film)

Numbers come from the three traces (main track `cycle`) and `data/lesson.json` via `numbers_ok` sources. Hook, aha, mental model, recognise, traps and cost text are the site's own (`hook`, `mentalModel`, `recognise`, `template.notes`).

## Claims the site does not already make
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | Cycle detection is used to find infinite loops in programs and to test pseudorandom number generators. | s01c | Verified (search summary of the Wikipedia article's list of applications). Phrase hedged ("is used"). | https://en.wikipedia.org/wiki/Cycle_detection |
| 2 | Pollard's rho factoring uses a cycle-finding idea (originally Floyd's method), so "a close cousin... uses it to factor large numbers". | s01c | Verified in the same search (Pollard's rho, 1975; Brent later swapped Floyd's method for his own). Kept as "uses it", not "invented from it". | https://en.wikipedia.org/wiki/Cycle_detection · https://en.wikipedia.org/wiki/Pollard%27s_rho_algorithm |
| 3 | Finding the middle of a list with slow/fast pointers is how merge sort splits a linked list. | s01c | Verified (Baeldung, CodePath, AlgoMaster guides). The even-length behaviour (start both at head returns the second middle) matches the site's note. | https://www.baeldung.com/cs/merge-sort-linked-list · https://github.com/codepath/compsci_guides/wiki/Find-the-Middle · https://algomaster.io/learn/dsa/sort-list |
| 4 | "Floyd's second phase" naming. | s07a | Site already uses it (glossary). Not repeated as history. | lesson `mentalModel.glossary` |

## Dropped
- Any attribution claim ("Floyd invented it"): sources say credit to Floyd may be a misattribution (not in his published work; Knuth is a likely source). Not stated in the film.
- "Pollard's rho solves discrete logarithms": only a secondary popular-science source; dropped.

## Method note
WebFetch was not used; verification used WebSearch result summaries only. A reviewer with open network access should open the URLs above once before Gate 1 sign-off.
