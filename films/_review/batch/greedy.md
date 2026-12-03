# Batch review: GROUP greedy

Lengths from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm). All four films PASS.

| Film | The idea | Chapters | Est. length | Predict pauses |
|---|---|---|---|---|
| greedy/interval-scheduling (short) | Sort by end; keep what starts at or after the last end, drop the overlap. | Sort by end [0–1] · Keep or drop [2–7] · Drop the overlap [8–10] · The answer [11–11] | 1:59 (119.3 s) | frame 7, `keep-or-drop`: "The last kept interval ends at 3. Next is 1–3, which starts at 1. Keep it or drop it?" |
| greedy/jump-game (short) | Keep one number, reach; if the next index is past it, you are stuck. | The problem [0–0] · Stretch the reach [1–2] · No gain [3–8] · Stuck [9–10] | 1:49 (109.2 s) | frame 8, `stuck-or-not`: "Reach is 3. We step to index 4 next. Can we stand there?" |
| greedy/merge-intervals (short) | Sort by start so overlaps are neighbours, then stretch the last interval or start a new one. | Sort by start [0–1] · Merge or new [2–5] · Gaps and overlaps [6–10] · The result [11–11] | 1:58 (117.7 s) | frame 5, `merge-or-new`: "The last merged interval ends at 6. Next is 8–10, which starts at 8. Merge or start a new interval?" |
| greedy (lesson) | Take the pick that leaves the most room, never look back, and be able to argue why it is safe (exchange argument). | The question [—] · The picture [—] · Watch it run [0–11] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:51 (291.5 s) | frame 7 of `intervals`, `keep-or-drop`: "The last kept interval ends at 3. Next is 1–3, which starts at 1. Keep it or drop it?" |

## greedy/interval-scheduling

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | Sort by end | 0–1 | 37.3 | You have four meeting requests: 1 to 2, 2 to 3, 3 to 4, and 1 to 3. |
| s02a | Keep or drop | 2–7 (predict at 7) | 34.5 | Nothing is kept yet, so the first interval always fits. |
| s03a | Drop the overlap | 8–10 | 24.5 | Drop it. |
| s04a | The answer | 11–11 | 23.0 | Done. |

## greedy/jump-game

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 31.9 | Each number says how far you can jump from that index. |
| s02a | Stretch the reach | 1–2 | 20.6 | Index 0 is inside the reach of 0, so we can stand on it. |
| s03a | No gain | 3–8 (predict at 8) | 30.3 | Index 1 is inside the reach of 3, so jump 2 from 1 lands as far as 3. |
| s04a | Stuck | 9–10 | 26.4 | No. |

## greedy/merge-intervals

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | Sort by start | 0–1 | 35.7 | Here are five time ranges: 8 to 10, 1 to 3, 2 to 6, 17 to 20, and 15 to 18. |
| s02a | Merge or new | 2–5 (predict at 5) | 32.2 | Take 1 to 3 as the first merged interval. |
| s03a | Gaps and overlaps | 6–10 | 26.0 | A new one. |
| s04a | The result | 11–11 | 23.7 | Done. |

## greedy

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 24.1 | You have a meeting room and a pile of requests for today. |
| s01b | The question | — | 17.1 | Now try a rule instead. |
| s01c | The question | — | 19.5 | Why is that safe? |
| s02a | The picture | — | 20.6 | Think of packing your day. |
| s02b | The picture | — (still) | 19.9 | Here's the picture. |
| s03a | Watch it run | 0–1 | 19.5 | Let's run it on those four. |
| s03b | Watch it run | 2–7 (predict at 7) | 31.0 | Nothing is kept yet, so the first interval always fits. |
| s03c | Watch it run | 8–11 | 18.7 | Drop it. |
| s03d | Watch it run | — | 17.5 | The lesson has more runs, each in its own short. |
| s04a | Recognise it | — | 24.1 | When do you reach for greedy? |
| s05a | Traps | — | 19.5 | Trap one: the sort key. |
| s05b | Traps | — | 19.5 | Trap two: a greedy rule is a claim you must defend. |
| s06a | Cost | — | 17.5 | What does it cost? |
| s07a | Your turn | — | 23.0 | Let's recap. |

## Checker output

### greedy/interval-scheduling
```
greedy/interval-scheduling (short): 4 beats, 1 predict pause(s), est. 119.3 s (1:59) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      Sort by end                0–1               95     37.3   
s02a      Keep or drop               2–7               75     34.5   7 keep-or-drop
s03a      Drop the overlap           8–10              62     24.5   
s04a      The answer                 11–11             58     23.0   

chapters: Sort by end [0–1] · Keep or drop [2–7] · Drop the overlap [8–10] · The answer [11–11]

PASS
```
### greedy/jump-game
```
greedy/jump-game (short): 4 beats, 1 predict pause(s), est. 109.2 s (1:49) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               81     31.9   
s02a      Stretch the reach          1–2               52     20.6   
s03a      No gain                    3–8               64     30.3   8 stuck-or-not
s04a      Stuck                      9–10              67     26.4   

chapters: The problem [0–0] · Stretch the reach [1–2] · No gain [3–8] · Stuck [9–10]

PASS
```
### greedy/merge-intervals
```
greedy/merge-intervals (short): 4 beats, 1 predict pause(s), est. 117.7 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      Sort by start              0–1               91     35.7   
s02a      Merge or new               2–5               69     32.2   5 merge-or-new
s03a      Gaps and overlaps          6–10              66     26.0   
s04a      The result                 11–11             60     23.7   

chapters: Sort by start [0–1] · Merge or new [2–5] · Gaps and overlaps [6–10] · The result [11–11]

PASS
```
### greedy
```
greedy (lesson): 14 beats, 1 predict pause(s), est. 291.5 s (4:51) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 61     24.1   
s01b      The question               —                 43     17.1   
s01c      The question               —                 49     19.5   
s02a      The picture                —                 52     20.6   
s02b      The picture                —                 50     19.9   
s03a      Watch it run               0–1               49     19.5   
s03b      Watch it run               2–7               66     31.0   7 keep-or-drop
s03c      Watch it run               8–11              47     18.7   
s03d      Watch it run               —                 44     17.5   
s04a      Recognise it               —                 61     24.1   
s05a      Traps                      —                 49     19.5   
s05b      Traps                      —                 49     19.5   
s06a      Cost                       —                 44     17.5   
s07a      Your turn                  —                 58     23.0   

chapters: The question [—] · The picture [—] · Watch it run [0–11] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
Verified: activity selection / interval scheduling is the classic name for the earliest-finish-first problem, proved by an exchange argument (UNC, HKU, UMD course notes; see `films/_lessons/greedy/research.md`). Jump Game single-pass farthest-reach, O(n) / O(1) (LeetCode write-ups; official editorial not checked). WebSearch only, WebFetch not used.
Dropped: Huffman coding / DEFLATE as a real-world greedy use (DEFLATE's Huffman use is sourced, but "greedy" for it was not); any real-world use of interval merging; any history of greedy algorithms.

## Issues
- Checker bug (not edited): rule cues `r_<anchor>` are compared after `ruleNorm` strips every non-alphanumeric character, so anchors containing symbols (`greedy` intervals `init` "removed = 0, last end = −∞" and `drop` "(removed += 1)"; jump-game `init` and `extend`; any anchor with `=`/`+=`/`max(...)`) cannot be cued with spoken words ("equals", "plus equals", "minus infinity"). I left those `r_` cues out of the storyboards and narrate the rules in natural words. Sort/check/keep/done and all merge-intervals anchors are cued.
- Lesson film `s03d` (the other two tracks, one sentence each) has no frames or `track`, so the checker does not require the jump/merge answer frames; they are shown in their own shorts.
- Number words ("one", "first", "single" is fine) count as numbers in the checker, so narration avoids "one" where it is not a value.
