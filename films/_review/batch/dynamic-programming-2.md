# Batch dynamic-programming-2: Gate 1

Lengths from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict). All four PASS. Long traces are compressed by fast-forward between beats (checker WARNs for skipped frames are intentional).

| Film | The idea | Chapters | Est. length | Predict pauses |
|---|---|---|---|---|
| dynamic-programming/knapsack (short) | Take it or leave it: each cell is the larger of skip and take, reading the table. | The problem [0–1] · Take or skip [2–4] · Reuse the table [17–18] · The last choice [22–24] · The answer [25–26] | 1:44 (103.9 s) | frame 24, `take-or-skip`: Item 3 (weight 4, value 5) at capacity 5: skip keeps 7, take gives 5. Take it / Skip it |
| dynamic-programming/lcs (short) | Same letter: diagonal plus 1; different: the better of up and left. | The problem [0–1] · Same letter? [6–6] · Match or max [7–9] · The corner [32–34] · Read it out [35–39] | 1:42 (102.3 s) | frame 6, `match-or-max`: dp[1][3] compares A with A. How is it filled? (Match: diagonal + 1 / No match: max of up and left) |
| dynamic-programming/edit-distance (short) | Matching letters copy the diagonal; otherwise 1 plus the smallest neighbour. | The problem [0–1] · Different letters [2–3] · Same letter? [10–10] · Free copy [11–13] · The distance [30–32] | 1:37 (96.9 s) | frame 10, `copy-or-edit`: dp[2][2] compares o with o. Copy the diagonal, or 1 + the smallest neighbour? |
| dynamic-programming/lis (short) | Each number extends the best run behind any smaller earlier number. | The problem [0–2] · Can it extend? [11–11] · Extend a run [12–12] · The last number [27–30] · Read it out [31–34] | 1:44 (104.3 s) | frame 11, `can-extend`: Can a[3] = 5 extend the run ending at j = 2 (a[2] = 2)? Yes / No |

## dynamic-programming/knapsack

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–1 | 20.6 | Three items, a bag that holds 5. |
| s02a | Take or skip | 2–4 | 19.1 | Row 1 is item 1, which weighs 2. |
| s03a | Reuse the table | 17–18 | 17.1 | Fast-forward to row 2, item 2, which weighs 3. |
| s04a | The last choice | 22–24 | 25.6 | Row 3, item 3, which weighs 4. |
| s05a | The answer | 25–26 | 21.4 | Skipping wins. |

## dynamic-programming/lcs

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–1 | 23.0 | Two words: A, B, C, B and B, C, A, B. |
| s02a | Same letter? | 6–6 | 22.9 | Fill row by row. |
| s03a | Match or max | 7–9 | 19.5 | Same letter, so both letters join the subsequence: diagonal plus 1, and dp of 1, 3 is 1. |
| s04a | The corner | 32–34 | 17.1 | Fast-forward through the middle rows. |
| s05a | Read it out | 35–39 | 19.9 | B matches, so B is in. |

## dynamic-programming/edit-distance

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–1 | 20.6 | Turn horse into ros. |
| s02a | Different letters | 2–3 | 16.4 | First cell. |
| s03a | Same letter? | 10–10 | 23.7 | Fast-forward to row 2. |
| s04a | Free copy | 11–13 | 17.9 | Copy the diagonal. |
| s05a | The distance | 30–32 | 18.3 | Fast-forward to the last cell. |

## dynamic-programming/lis

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–2 | 21.8 | Six numbers: 10, 9, 2, 5, 3, 7. |
| s02a | Can it extend? | 11–11 | 21.8 | Fast-forward: 10 and 9 are never smaller than 2, or than 5, so those all skip. |
| s03a | Extend a run | 12–12 | 19.5 | Yes. |
| s04a | The last number | 27–30 | 18.7 | Fast-forward to the last number, 7. |
| s05a | Read it out | 31–34 | 22.6 | The largest dp value is 3, at index 5. |

## Checker outputs
### knapsack
```
dynamic-programming/knapsack (short): 5 beats, 1 predict pause(s), est. 103.9 s (1:44) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–1               52     20.6   
s02a      Take or skip               2–4               48     19.1   
s03a      Reuse the table            17–18             43     17.1   
s04a      The last choice            22–24             52     25.6   24 take-or-skip
s05a      The answer                 25–26             54     21.4   

chapters: The problem [0–1] · Take or skip [2–4] · Reuse the table [17–18] · The last choice [22–24] · The answer [25–26]
WARN  beat s03a: skips frames 5–16 of trace
WARN  beat s04a: skips frames 19–21 of trace

PASS
```
### lcs
```
dynamic-programming/lcs (short): 5 beats, 1 predict pause(s), est. 102.3 s (1:42) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–1               58     23.0   
s02a      Same letter?               6–6               45     22.9   6 match-or-max
s03a      Match or max               7–9               49     19.5   
s04a      The corner                 32–34             43     17.1   
s05a      Read it out                35–39             50     19.9   

chapters: The problem [0–1] · Same letter? [6–6] · Match or max [7–9] · The corner [32–34] · Read it out [35–39]
WARN  beat s02a: skips frames 2–5 of trace
WARN  beat s04a: skips frames 10–31 of trace

PASS
```
### edit-distance
```
dynamic-programming/edit-distance (short): 5 beats, 1 predict pause(s), est. 96.9 s (1:37) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–1               52     20.6   
s02a      Different letters          2–3               41     16.4   
s03a      Same letter?               10–10             47     23.7   10 copy-or-edit
s04a      Free copy                  11–13             45     17.9   
s05a      The distance               30–32             46     18.3   

chapters: The problem [0–1] · Different letters [2–3] · Same letter? [10–10] · Free copy [11–13] · The distance [30–32]
WARN  beat s03a: skips frames 4–9 of trace
WARN  beat s05a: skips frames 14–29 of trace

PASS
```
### lis
```
dynamic-programming/lis (short): 5 beats, 1 predict pause(s), est. 104.3 s (1:44) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–2               55     21.8   
s02a      Can it extend?             11–11             42     21.8   11 can-extend
s03a      Extend a run               12–12             49     19.5   
s04a      The last number            27–30             47     18.7   
s05a      Read it out                31–34             57     22.6   

chapters: The problem [0–2] · Can it extend? [11–11] · Extend a run [12–12] · The last number [27–30] · Read it out [31–34]
WARN  beat s02a: skips frames 3–10 of trace
WARN  beat s04a: skips frames 13–26 of trace

PASS
```

## Research
Verified (WebSearch only, URLs in each research.md): O(nW) knapsack table, LCS/edit distance O(mn) (not spoken), LIS O(n squared) (spoken), definition of subsequence. WebFetch not attempted. Dropped: nothing unverifiable; no history or real-world uses used.

## Issues
- Checker: an `fN` cue phrase cannot repeat inside one narration, and rules whose text contains `dp[i − 1][w]` or `a[:i]` cannot be spoken naturally (the checker's normaliser turns the minus into a token), so those rules (init, skip, match, mismatch, edit, check) were not given `r_` cues. Not edited; worked around.
- Skipped frames only warn in the checker, so long traces are compressed between beats; within a beat every frame needs a cue.
- Knapsack predict uses the second (surprising) choice, frame 24, not the first.
