# Batch: dynamic-programming-1 (lesson dynamic-programming, climb-stairs, unique-paths, coin-change)

Lengths are from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict hold). All PASS.

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| dynamic-programming (lesson) | Solve each small version once, write it in a table, build bigger answers by reading the table. | The question · The picture · Watch it run [stairs 0–20] · Recognise it · Traps · The cost · Your turn | 4:47 (287.1 s) | stairs frame 2, `next-value`: "dp[1] = 1 and dp[0] = 1. What goes in dp[2]?" (answer: 2) |
| dynamic-programming/climb-stairs | Each stair is the sum of the two before it; fill left to right. | The problem [0] · Base cases [1–2] · Fill the table [3–19] · The answer [20] | 1:52 (112.0 s) | frame 2, `next-value`: "dp[1] = 1 and dp[0] = 1. What goes in dp[2]?" (answer: 2) |
| dynamic-programming/unique-paths | Each cell is the cell above plus the cell to the left. | The problem [0] · The edges [1–2] · Fill row by row [3–13] · The answer [14] | 1:53 (112.8 s) | frame 2, `next-value`: "The cell above holds 1 and the cell to the left holds 1. What goes in dp[1][1]?" (answer: 2) |
| dynamic-programming/coin-change | Try every coin for every amount and keep the smaller; greedy (4+1+1) loses to 3+3. | The problem [0–1] · Try every coin [2–11] · Keep the smaller [12–24] · The answer [25–31] | 1:57 (117.3 s) | frame 24, `best-coin`: "To make 6, which coin as the last one gives the fewest coins in total?" (answer: Coin 3) |

## dynamic-programming

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 20.6 | How many different ways can you climb 10 stairs, if every move is 1 stair or 2 stairs? |
| s01b | The question | — | 21.4 | Now look only at the last move. |
| s01c | The question | — | 19.1 | This idea sits behind tools you may use. |
| s02a | The picture | — | 24.1 | Think of a spreadsheet. |
| s02b | The picture | — | 17.9 | Here is that sheet as a grid, counting paths. |
| s03a | Watch it run | 0–2 | 26.0 | Let's run the stairs. |
| s03b | Watch it run | 3–9 | 17.1 | It's 2, because 1 plus 1 is 2. |
| s03c | Watch it run | 10–20 | 20.6 | Faster now. |
| s03d | Watch it run | — | 19.5 | The same table works in more dimensions. |
| s04a | Recognise it | — | 29.1 | When do you reach for a table? |
| s05a | Traps | — | 21.4 | Two traps. |
| s06a | The cost | — | 26.8 | What does it cost? |
| s07a | Your turn | — | 23.0 | Let's recap. |

## dynamic-programming/climb-stairs

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 21.0 | How many different ways can you climb 10 stairs, if every move is 1 stair or 2? |
| s02a | Base cases | 1–2 | 27.6 | Two cells need no formula. |
| s03a | Fill the table | 3–9 | 17.5 | It's 2, because 1 plus 1 is 2. |
| s03b | Fill the table | 10–19 | 23.0 | Now it speeds up. |
| s04a | The answer | 20–20 | 23.0 | Done. |

## dynamic-programming/unique-paths

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 21.4 | A robot stands at the top left of a 3 by 4 grid. |
| s02a | The edges | 1–2 | 26.4 | First row and first column are 1: only one straight path. |
| s03a | Fill row by row | 3–9 | 18.7 | It's 2, because 1 plus 1 is 2. |
| s03b | Fill row by row | 10–13 | 17.1 | Row 2 keeps going. |
| s04a | The answer | 14–14 | 29.1 | Done. |

## dynamic-programming/coin-change

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–1 | 23.0 | What's the fewest coins that make 6, using coins 1, 3 and 4? |
| s02a | Try every coin | 2–11 | 28.0 | Try every coin that fits. |
| s03a | Keep the smaller | 12–24 | 38.4 | Now it speeds up. |
| s04a | The answer | 25–31 | 28.0 | Coin 1 makes 3 coins, so dp of 6 starts at 3. |

## Checker outputs

```
dynamic-programming (lesson): 13 beats, 1 predict pause(s), est. 286.7 s (4:47) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 52     20.6   
s01b      The question               —                 54     21.4   
s01c      The question               —                 48     19.1   
s02a      The picture                —                 61     24.1   
s02b      The picture                —                 45     17.9   
s03a      Watch it run               0–2               53     26.0   2 next-value
s03b      Watch it run               3–9               43     17.1   
s03c      Watch it run               10–20             52     20.6   
s03d      Watch it run               —                 49     19.5   
s04a      Recognise it               —                 74     29.1   
s05a      Traps                      —                 54     21.4   
s06a      The cost                   —                 68     26.8   
s07a      Your turn                  —                 58     23.0   

chapters: The question [—] · The picture [—] · Watch it run [0–20] · Recognise it [—] · Traps [—] · The cost [—] · Your turn [—]

PASS
```

```
dynamic-programming/climb-stairs (short): 5 beats, 1 predict pause(s), est. 112.0 s (1:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               53     21.0   
s02a      Base cases                 1–2               57     27.6   2 next-value
s03a      Fill the table             3–9               44     17.5   
s03b      Fill the table             10–19             58     23.0   
s04a      The answer                 20–20             58     23.0   

chapters: The problem [0–0] · Base cases [1–2] · Fill the table [3–19] · The answer [20–20]

PASS
```

```
dynamic-programming/unique-paths (short): 5 beats, 1 predict pause(s), est. 112.8 s (1:53) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               54     21.4   
s02a      The edges                  1–2               54     26.4   2 next-value
s03a      Fill row by row            3–9               47     18.7   
s03b      Fill row by row            10–13             43     17.1   
s04a      The answer                 14–14             74     29.1   

chapters: The problem [0–0] · The edges [1–2] · Fill row by row [3–13] · The answer [14–14]

PASS
```

```
dynamic-programming/coin-change (short): 4 beats, 1 predict pause(s), est. 117.3 s (1:57) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–1               58     23.0   
s02a      Try every coin             2–11              71     28.0   
s03a      Keep the smaller           12–24             85     38.4   24 best-coin
s04a      The answer                 25–31             71     28.0   

chapters: The problem [0–1] · Try every coin [2–11] · Keep the smaller [12–24] · The answer [25–31]

PASS
```

## Research
Verified (sources in films/_lessons/dynamic-programming/research.md): diff and longest common subsequence; edit distance in spelling correction and DNA comparison. Dropped: Bellman history, shortest-path uses, Viterbi, Fibonacci remark, closed-form path count, coin-system greedy facts. WebFetch was not used; WebSearch summaries only.

## Issues
- Checker: rule cues (`r_<anchor>`) cannot match anchors with symbols (`dp[i − 1]`, `m × n`, `∞`, `−`) because it normalises them to words speech cannot match; only `r_look`, `r_base` (grid), `r_done` (grid) and `r_init` (stairs) were usable.
- Checker: `scenePool` ignores grid `rows` (the DP scene kind), so a `still` of `lesson:shape.scene` contributes no numbers; 4 and 6 were declared via `numbers_ok` from `lesson:shape.scene.rows`, and 10 had to be sourced from the hook question.
- Checker: a number word like "one" in on_screen or narration counts as the number 1, so on_screen text avoids number words.
- Coin change fits 117 s only by speaking one short phrase per frame in frames 12 to 24; the film is dense there.
