# Research: recursion (lesson film)

Main track: `factorial` (fact(4)), frames 0–11, one predict at frame 6 (`base-case-yet`). Other tracks (subsets, prune, n-queens, memoization) get one beat of sentences and no frames. Numbers come from `data/factorial/trace.json`, `data/lesson.json` or `data/memoization/trace.json` (listed in `numbers_ok`). No learner character.

| # | Claim in the narration | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Many parsers read nested expressions with functions that call each other, which is called recursive descent." | s01c | Verified (hedged "many"). Recursive descent parsers are built from mutually recursive procedures. | Wikipedia, "Recursive descent parser": https://en.wikipedia.org/wiki/Recursive_descent_parser · Crafting Interpreters, "Parsing Expressions": https://craftinginterpreters.com/parsing-expressions.html |
| 2 | "Backtracking, recursion that undoes its choices, is how a puzzle solver steps back from a dead end." | s01c | Matches the site's definition (lesson mentalModel.definition and glossary). | Wikipedia, "Backtracking": https://en.wikipedia.org/wiki/Backtracking |
| 3 | "Python stops at around a thousand calls by default." | s06a | Site already says it (glossary: "stack overflow"). Also verified: CPython's default recursion limit is 1000, raising RecursionError; the figure is a limit on interpreter stack depth, not an exact call count, hence "around". | RealPython, RecursionError: https://realpython.com/ref/builtin-exceptions/recursionerror/ · note.nkmk.me, getrecursionlimit: https://note.nkmk.me/en/python-sys-recursionlimit/ |
| 4 | "Fact of n makes n calls" and the stack at most n deep | s07a | Verified (site quiz also says n calls). | HKU notes: https://i.cs.hku.hk/~hkual/Notes/DivideAndConquerRecursion/factorial.html |
| 5 | Subsets cost O(n · 2^n), extra space O(n); fib(5) = 15 plain calls vs 9 memoized | s07a | From the site (template.time, template.notes; memoization trace gauge). | — |

## Dropped
- "Recursion is how file systems / directory trees are traversed": the search covered only parsing; unverified, dropped.
- No statistic about interviews or popularity.

## Method note
WebFetch was not tried on blocked hosts; verification used WebSearch result summaries only, so a reviewer with open network access should open the URLs once before Gate 1 is signed off.
