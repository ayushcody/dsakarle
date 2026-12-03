# Research: sorting/insertion-sort (algorithm short)

All numbers come from `data/trace.json` (preset `nums = [5, 2, 4, 6, 1, 3]`, result `[1, 2, 3, 4, 5, 6]`, 33 frames), checked by
`node films/_kit/check-storyboard.mjs films/sorting/insertion-sort`. Rule names are the trace's `anchors`, spoken verbatim.

## Already made by the site
| Narration | Source in the site |
|---|---|
| About n squared moves on average; about n if already in order | `data/lesson.json` `template.notes[1]`: "O(n) when the input is already sorted and O(n²) on average and in the worst case" |
| Cards slide past bigger cards until they fit | `mentalModel.metaphor[0]` |

## Claims the site does not make
None. Nothing outside the site and the trace is said.

## Verified but not used
- Insertion sort is used for short runs inside Timsort and below a threshold in quicksort implementations (Real Python glossary https://realpython.com/ref/computer-science-glossary/timsort/; Kansas State CIS 300 https://textbooks.cs.ksu.edu/cis300/sorting/insert/). Left out to keep the short in 120 s.
