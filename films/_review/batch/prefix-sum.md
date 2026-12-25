# Gate 1: prefix-sum batch

Estimates from `node films/_kit/check-storyboard.mjs` (155 wpm). All three films PASS. '—' means a page beat with no tracer frames.

| Film | The idea | Chapters | Est. length | Predict pauses |
|---|---|---|---|---|
| prefix-sum/range-sum (short) | Add once up front, keep running totals; every range sum is one subtraction. | The problem [0] · Build the prefix [1–6] · Answer queries [7–12] | 1:58 (117.8 s) | frame 6, `which-cells`: "To get sum(2..4), which two prefix cells do we subtract?" |
| prefix-sum/subarray-sum-k (short) | A stretch sums to k when two running sums differ by k; a map counts the earlier ones. | The problem [0] · Run, then look up [1–7] · A match [8–12] · The count [13–19] | 1:57 (117.0 s) | frame 7, `seen-it`: "Running sum 3, k = 3: is 0 in the map?" |
| prefix-sum (lesson) | Total at the end minus total just before: everything before cancels, so each query is O(1) after one O(n) build. | The question [—] · The picture [— (shape scene)] · Watch it run [range-sum 0–12] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:57 (296.7 s) | frame 6 of `range-sum`, `which-cells`: "To get sum(2..4), which two prefix cells do we subtract?" |

## prefix-sum/range-sum (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 24.1 | Here are six numbers: 3, negative 1, 4, 1, 5, 9. |
| s02a | Build the prefix | 1–3 | 21.4 | Now build, one cell at a time. |
| s02b | Build the prefix | 4–6 (predict at 6) | 26.8 | Same again, faster. |
| s03a | Answer queries | 7–8 | 19.5 | Take prefix 5, which is 12, and prefix 2, which is 2. |
| s03b | Answer queries | 9–12 | 26.0 | Two more queries, faster. |

## prefix-sum/subarray-sum-k (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 24.1 | Six numbers, some negative: 2, negative 3, 4, 1, negative 2, 3. |
| s02a | Run, then look up | 1–5 | 23.0 | Add nums of i to the running sum, and it is 2. |
| s02b | Run, then look up | 6–7 (predict at 7) | 23.7 | Store negative 1, then add 4. |
| s03a | A match | 8–12 | 19.9 | Yes. |
| s04a | The count | 13–19 | 26.4 | Add negative 2: the running sum is 2, and we need negative 1. |

## prefix-sum (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 26.4 | A fitness app keeps your step count for every day of the year. |
| s01b | The question | — | 20.2 | Here's the trick. |
| s01c | The question | — | 22.6 | This idea turns up well beyond step counts. |
| s02a | The picture | — | 26.0 | Think of a car's odometer. |
| s02b | The picture | — | 22.2 | Now lay it over an array: 3, negative 1, 4, 1, 5, 9. |
| s03a | Watch it run | 0–6 (predict at 6) | 33.4 | Let's run it on those numbers. |
| s03b | Watch it run | 7–12 | 23.7 | The answer: take prefix 5, which is 12, and prefix 2, which is 2. |
| s03c | Watch it run | — | 19.1 | The lesson has another run, in its own short: Subarrays that sum to k. |
| s04a | Recognise it | — | 28.0 | When do you reach for prefix sums? |
| s05a | Traps | — | 23.0 | Watch for traps. |
| s06a | Cost | — | 26.0 | What does it cost? |
| s07a | Your turn | — | 26.0 | Let's recap. |

## Checker outputs

```
prefix-sum/range-sum (short): 5 beats, 1 predict pause(s), est. 117.8 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               61     24.1   
s02a      Build the prefix           1–3               54     21.4   
s02b      Build the prefix           4–6               55     26.8   6 which-cells
s03a      Answer queries             7–8               49     19.5   
s03b      Answer queries             9–12              66     26.0   

chapters: The problem [0–0] · Build the prefix [1–6] · Answer queries [7–12]

PASS

prefix-sum/subarray-sum-k (short): 5 beats, 1 predict pause(s), est. 117.0 s (1:57) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               61     24.1   
s02a      Run, then look up          1–5               58     23.0   
s02b      Run, then look up          6–7               47     23.7   7 seen-it
s03a      A match                    8–12              50     19.9   
s04a      The count                  13–19             67     26.4   

chapters: The problem [0–0] · Run, then look up [1–7] · A match [8–12] · The count [13–19]

PASS

prefix-sum (lesson): 12 beats, 1 predict pause(s), est. 296.7 s (4:57) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 67     26.4   
s01b      The question               —                 51     20.2   
s01c      The question               —                 57     22.6   
s02a      The picture                —                 66     26.0   
s02b      The picture                —                 56     22.2   
s03a      Watch it run               0–6               72     33.4   6 which-cells
s03b      Watch it run               7–12              60     23.7   
s03c      Watch it run               —                 48     19.1   
s04a      Recognise it               —                 71     28.0   
s05a      Traps                      —                 58     23.0   
s06a      Cost                       —                 66     26.0   
s07a      Your turn                  —                 66     26.0   

chapters: The question [—] · The picture [—] · Watch it run [0–12] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
Verified (WebSearch summaries only): summed-area table / integral image; Viola-Jones use of it for constant-time rectangle sums; prefix sums + hash map for subarray-sum-k (and sliding window needing non-negatives). Sources in each research.md.
Dropped: parallel-scan uses, invention history, Crow 1984 origin (not verified or cut for length).

## Issues
- Checker `ruleNorm` cannot match rule anchors containing bracket expressions with spaces, `=` or `−` (range-sum `build`/`query`; subarray-sum-k `init`/`check`). Those rules are said in plain words with no `r_` cue; `r_init` (range-sum), `r_add`, `r_store`, `r_done` are used. Not edited.
- Checker `scenePool` ignores `composite` scenes (`parts[]`): cell numbers of both prefix-sum scenes are not in the frame pool. Handled with `numbers_ok` from `trace:preset.value.nums` and `lesson:shape.scene.parts.N.scene.cells`.
- Checker counts number words like "one"/"two" in on_screen/narration, which forced rewording or small `numbers_ok` entries.
- `numbers_ok` cannot verify a negative value spoken as a word ("negative 1" is read as 1).
- Lesson film is 296.7 s, close to the 300 s cap.
