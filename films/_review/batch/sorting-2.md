# Batch sorting-2: merge, quick and heap sort shorts

Estimates from check-storyboard.mjs (155 wpm, +0.5 s per beat, +5 s per predict). All three PASS.

| Film | The idea | Chapters | Est. length | Predict pauses |
|---|---|---|---|---|
| sorting/merge-sort | Split to single numbers, then merge sorted piles by comparing only the fronts. | Split down [0-5] · Merge a pair [6-8] · Merge bigger runs [19-39] · The sorted row [46-47] | 1:56 (115.9 s) | frame 5, `which-goes-first`: "Left has 5, right has 2. Which goes into the buffer next?" (Left / Right) |
| sorting/quick-sort | Pick a pivot, swap smaller numbers to the front, drop the pivot in its final slot, repeat on each side. | Pick a pivot [0-2] · Partition [3-9] · Sort each side [10-15] · Sorted [25-26] | 1:37 (96.8 s) | frame 2, `swap-or-not`: "The pivot is 5. Next j lands on 7. Does it get swapped to the small side?" (Swap it left / Leave it) |
| sorting/heap-sort | Build a max-heap, then repeatedly swap the biggest to the end and sift the new root down. | Build the heap [0-4] · Finish the heap [5-10] · Extract the biggest [11-14] · Sorted [29-31] | 1:45 (104.9 s) | frame 4, `swap-or-stop`: "10 is above its bigger child 5. What happens next?" (Swap and sink / Stop: it stays) |

## sorting/merge-sort

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | Split down | 0-5 (predict at 5) | 36.5 | Here are eight numbers: 5, 2, 4, 7, 1, 3, 2, 6. |
| s02a | Merge a pair | 6-8 | 20.2 | Right. |
| s03a | Merge bigger runs | 19-19 | 16.4 | Skip ahead. |
| s03b | Merge bigger runs | 36-39 | 19.1 | Skip to the right half. |
| s04a | The sorted row | 46-47 | 23.7 | Copy it back, and every merge is finished. |

## sorting/quick-sort

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | Pick a pivot | 0-2 (predict at 2) | 31.4 | Eight numbers again: 4, 7, 1, 6, 2, 8, 3, 5. |
| s02a | Partition | 3-9 | 21.0 | No. |
| s03a | Sort each side | 10-15 | 16.0 | Now the left side, indexes 0 to 3. |
| s04a | Sorted | 25-26 | 28.4 | Skip ahead. |

## sorting/heap-sort

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | Build the heap | 0-4 (predict at 4) | 32.6 | Six numbers: 4, 10, 3, 5, 1, 7. |
| s02a | Finish the heap | 5-10 | 23.3 | It stays. |
| s03a | Extract the biggest | 11-14 | 22.2 | Now extract. |
| s04a | Sorted | 29-31 | 26.8 | Skip ahead. |

## Checker output

```
sorting/merge-sort (short): 5 beats, 1 predict pause(s), est. 115.9 s (1:56) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      Split down                 0–5               80     36.5   5 which-goes-first
s02a      Merge a pair               6–8               51     20.2   
s03a      Merge bigger runs          19–19             41     16.4   
s03b      Merge bigger runs          36–39             48     19.1   
s04a      The sorted row             46–47             60     23.7   

chapters: Split down [0–5] · Merge a pair [6–8] · Merge bigger runs [19–39] · The sorted row [46–47]
WARN  beat s03a: skips frames 9–18 of trace
WARN  beat s03b: skips frames 20–35 of trace
WARN  beat s04a: skips frames 40–45 of trace

PASS

sorting/quick-sort (short): 4 beats, 1 predict pause(s), est. 96.8 s (1:37) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      Pick a pivot               0–2               67     31.4   2 swap-or-not
s02a      Partition                  3–9               53     21.0   
s03a      Sort each side             10–15             40     16.0   
s04a      Sorted                     25–26             72     28.4   

chapters: Pick a pivot [0–2] · Partition [3–9] · Sort each side [10–15] · Sorted [25–26]
WARN  beat s04a: skips frames 16–24 of trace

PASS

sorting/heap-sort (short): 4 beats, 1 predict pause(s), est. 104.9 s (1:45) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      Build the heap             0–4               70     32.6   4 swap-or-stop
s02a      Finish the heap            5–10              59     23.3   
s03a      Extract the biggest        11–14             56     22.2   
s04a      Sorted                     29–31             68     26.8   

chapters: Build the heap [0–4] · Finish the heap [5–10] · Extract the biggest [11–14] · Sorted [29–31]
WARN  beat s04a: skips frames 15–28 of trace

PASS

```

## Research
- merge-sort, quick-sort: no outside claims; everything is already on the site (`template.notes`). 
- heap-sort: O(n log n), in place, not stable verified via WebSearch (Wikipedia, Brilliant, Codecademy, UW CSE 373); WebFetch not used. Sources in research.md.
- Dropped: nothing.

## Issues
- Fast-forward means skipping frames between beats (checker warns, no error); every shown frame still has a cue and the answer frame is shown.
- Rule cues containing `;` or parentheses (quick `pivot`, `recurse`, merge `take` paren form, heap `extract`) cannot be spoken verbatim without awkwardness; I dropped r_pivot, r_recurse, r_extract and spoke `take` without the parentheses (the checker accepted it). Not a checker bug, just a note.
- Merge sort at 115.9 s is close to the 120 s ceiling.
