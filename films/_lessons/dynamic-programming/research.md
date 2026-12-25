# Research: dynamic-programming (lesson film)

Data: `data/lesson.json` and `data/{stairs,paths,coins,knapsack,lcs,edit-distance,lis}/trace.json`. Main track `stairs` (`dynamic-programming/climb-stairs`, `n = 10`, result `89`), condensed in three beats with one predict pause (frame 2, `next-value`). Other tracks get one sentence (beat s03d), and no frames of them are shown.
Every number is checked by `node films/_kit/check-storyboard.mjs films/_lessons/dynamic-programming`; non-frame numbers are declared in `numbers_ok` with a `from` path. Note: the 10 in "4 plus 6 makes 10" (s02b) is checked against the hook question only because the checker's still pool does not read grid `rows`; 4 and 6 are verified against `lesson:shape.scene.rows`.

## Already made by the site
| Narration | Source |
|---|---|
| 10 stairs, 1 or 2 per move, 89 routes, about 1.6 times longer per stair, 45 stairs passes 1.8 billion | `hook.question`, `hook.paragraphs[0]` |
| Last move from stair 9 or 8; 55 + 34 = 89 | `hook.paragraphs[1]`, `hook.aha` |
| Spreadsheet metaphor; "solve each small version once" | `mentalModel.metaphor`, `mentalModel.click` |
| Shape: focus cell reads above (4) and left (6) | `shape.scene`, `shape.callouts` |
| Run: stairs table 1, 1, 2, 3, 5 ... 89 | `data/stairs/trace.json` |
| Other tracks: grid paths, coin change, knapsack, LCS, edit distance, LIS | `stage.tracks[].label` |
| Recognise: how many ways / min / max, exponential brute force, repeated subproblems; greedy when a local choice is provably safe; recursion to list all | `recognise.useWhen`, `recognise.notWhen` |
| Traps: greedy fails for coins 1, 3, 4, amount 6 (4+1+1 = 3 vs 3+3 = 2); a cell reading an unfilled cell is wrong, not slow | `examples[2]`, `recognise.quiz[4]`, `template.notes[4]` |
| Cost: states times work per state; stairs O(n); grid O(m · n); coin change amount times coins; stairs need only the last two cells | `template.notes[1]`, `template.notes[2]`, `examples[*].time` |
| Self-test: why plain recursion is slow near stair 40 | `conceptQuiz[0]` |

## Claims the site does not make (verified on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Tools like diff compare files by finding the longest common subsequence of their lines." | s01c | Verified, hedged ("tools like diff"). diff treats lines as sequence items and the common lines are an LCS; real diff uses optimised variants (Hunt-McIlroy / Hunt-Szymanski), not the plain table, so the film does not claim diff uses this exact table. | Wikipedia, "Diff": https://en.wikipedia.org/wiki/Diff · Wikipedia, "Hunt-Szymanski algorithm": https://en.wikipedia.org/wiki/Hunt%E2%80%93Szymanski_algorithm · Hunt and McIlroy, "An Algorithm for Differential File Comparison": https://www.academia.edu/9947608/An_Algorithm_for_Differential_File_Comparison |
| 2 | "Edit distance, filled in with the same kind of table, is used in spelling correction and to compare DNA sequences." | s01c | Verified. Wikipedia's "Edit distance" names spelling correction (NLP) and bioinformatics (DNA similarity) and says it is computed by a dynamic programming algorithm credited to Wagner and Fischer, in Theta(mn) time. | Wikipedia, "Edit distance": https://en.wikipedia.org/wiki/Edit_distance · UMass CS311 lecture notes: https://people.cs.umass.edu/~marius/class/cs311-fa18/lec14-nup.pdf · Edinburgh IADS lecture: https://opencourse.inf.ed.ac.uk/sites/default/files/2026-01/iads_20_edit.pdf |

## Dropped
- History (Bellman coining "dynamic programming" in the 1950s, and why the name): not checked in this session, so not said.
- Shortest-path uses (Floyd-Warshall, Bellman-Ford) and Viterbi decoding: not checked, so not said.
- "These stair numbers are Fibonacci numbers": true but unnecessary, not said.

## Method note
Results come from WebSearch summaries only; WebFetch was not tried on the pages (it is blocked for many hosts here). A reviewer should open the URLs once before Gate 1 sign-off. No learner character is used. Checker limitation: rule cues for rules whose anchors contain symbols (`dp[r][c]`, `m × n`, `∞`, `−`) cannot match natural speech, so only `r_look` is used.
