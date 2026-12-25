# Research: greedy/interval-scheduling (short)

Data: `data/`. Every number is checked by `node films/_kit/check-storyboard.mjs greedy/interval-scheduling`. Searches were WebSearch only (WebFetch not used); results are summaries of the pages listed.

## Already made by the site
Sort by end, touching is fine, exchange argument in one sentence, O(n log n) time, only two numbers kept: `template.notes[0-3]`, `template.time`.

## Claims the site does not make
| Claim | Status | Sources |
|---|---|---|
| None beyond the site's own notes. The exchange-argument sentence (swap the first meeting of a best plan for the earliest-ending one, nothing later is bumped) is the site's `hook.aha`; it also matches the standard proof. | Verified | UNC COMP550 greedy slides https://www.cs.unc.edu/~shareef/teaching/comp550/slides/07a-greedy.pdf · HKU, Activity selection problem https://i.cs.hku.hk/~hkual/Notes/Greedy/ActivitySelectionProblem.html · UMD CMSC451 lecture notes https://www.cs.umd.edu/class/fall2025/cmsc451-0101/Lects/lect05-greedy-sched.pdf · Northeastern, greedy scheduling notes https://khoury.northeastern.edu/home/vip/teach/Algorithms/5_greedy/notes/lect07-greedy-sched.pdf |

## Dropped
Nothing.

## Method note
Wording for rules with symbols (`= 0`, `−∞`, `+= 1`) is spoken naturally and is not tagged with an `r_` cue, because the checker strips symbols when comparing a cue with the anchor (see the batch review file).
