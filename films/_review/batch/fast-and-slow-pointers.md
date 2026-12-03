# Gate 1: fast-and-slow-pointers

Estimates from `node films/_kit/check-storyboard.mjs` (155 wpm). All four PASS.

| Film | The idea | Chapters | Est. length | Predict pauses |
|---|---|---|---|---|
| fast-and-slow-pointers/cycle | If fast ever catches slow, the list loops; if fast runs off the end, it does not. | The problem [0–0] · The first lap [1–3] · Round the loop [4–8] · They meet [9–10] | 1:50 (109.6 s) | frame 3, `meet-or-null`: slow and fast are on different nodes. At the next loop test, does fast still have two nodes ahead? (Still racing / Fast runs out) |
| fast-and-slow-pointers/middle | When fast runs off the end, slow is halfway. | The problem [0–0] · Two laps [1–4] · The middle [5–6] | 1:36 (96.0 s) | frame 4, `keep-going`: fast is on the last node. Can fast take two more steps? (Yes, another lap / No, stop) |
| fast-and-slow-pointers/cycle-start | After they meet, restart slow at the head and walk both at speed 1: they meet at the loop start. | The problem [0–0] · Phase 1: the race [1–12] · Phase 2: reset [13–13] · The cycle start [14–16] | 1:52 (111.6 s) | frame 13, `speed-after-reset`: slow is back on the head. How many steps does fast take each lap? (1 step / 2 steps) |
| fast-and-slow-pointers (lesson) | Two pointers at different speeds find loops and middles in O(n) time, O(1) space. | The question [—] · The picture [—] · Watch it run [0–10] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:49 (288.5 s) | frame 3, `meet-or-null`: slow and fast are on different nodes. At the next loop test, does fast still have two nodes ahead? (Still racing / Fast runs out) |

## fast-and-slow-pointers/cycle

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 29.9 | Here is a linked list of four nodes: 3, 2, 0, minus 4. |
| s02a | The first lap | 1–3 (predict at 3) | 29.1 | Both start on 3. |
| s03a | Round the loop | 4–8 | 20.2 | Still racing: on a loop, every node has a next. |
| s04a | They meet | 9–10 | 30.3 | They are both on minus 4, so fast has caught up with slow. |

## fast-and-slow-pointers/middle

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 23.0 | Here is a list of five nodes: 1, 2, 3, 4, 5. |
| s02a | Two laps | 1–2 | 19.9 | Both start on 1. |
| s02b | Two laps | 3–4 (predict at 4) | 22.9 | Next lap. |
| s03a | The middle | 5–6 | 30.3 | No, stop. |

## fast-and-slow-pointers/cycle-start

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 24.5 | Here are six nodes: 4, 8, 15, 16, 23, 42. |
| s02a | Phase 1: the race | 1–6 | 18.7 | Same race as before. |
| s02b | Phase 1: the race | 7–12 | 19.5 | Next lap. |
| s03a | Phase 2: reset | 13–13 (predict at 13) | 25.2 | Phase 2, put slow back on the head, 4, and leave fast on 23. |
| s04a | The cycle start | 14–16 | 23.7 | The answer is 1 step. |

## fast-and-slow-pointers (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 27.6 | Two runners start together on a track you can't see. |
| s01b | The question | — | 22.2 | Here's the idea. |
| s01c | The question | — | 21.4 | This idea shows up for real. |
| s02a | The picture | — | 26.0 | Picture a tortoise and a hare starting together. |
| s02b | The picture | — | 16.8 | Now the picture on a list. |
| s03a | Watch it run | 0–3 (predict at 3) | 33.0 | Let's run it on a smaller loop: 3, 2, 0, minus 4, where the tail links back to 2. |
| s03b | Watch it run | 4–8 | 21.0 | Still racing: on a loop, every node has a next. |
| s03c | Watch it run | 9–10 | 24.1 | Both on minus 4: fast has caught up with slow. |
| s04a | Recognise it | — | 24.5 | When do you reach for these pointers? |
| s05a | Traps | — | 20.6 | Two traps. |
| s06a | Cost | — | 26.4 | What does it cost? |
| s07a | Your turn | — | 24.9 | Let's recap. |

## Checker outputs

### fast-and-slow-pointers/cycle
```
fast-and-slow-pointers/cycle (short): 4 beats, 1 predict pause(s), est. 109.6 s (1:50) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               76     29.9   
s02a      The first lap              1–3               61     29.1   3 meet-or-null
s03a      Round the loop             4–8               51     20.2   
s04a      They meet                  9–10              77     30.3   

chapters: The problem [0–0] · The first lap [1–3] · Round the loop [4–8] · They meet [9–10]

PASS
```
### fast-and-slow-pointers/middle
```
fast-and-slow-pointers/middle (short): 4 beats, 1 predict pause(s), est. 96.0 s (1:36) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               58     23.0   
s02a      Two laps                   1–2               50     19.9   
s02b      Two laps                   3–4               45     22.9   4 keep-going
s03a      The middle                 5–6               77     30.3   

chapters: The problem [0–0] · Two laps [1–4] · The middle [5–6]

PASS
```
### fast-and-slow-pointers/cycle-start
```
fast-and-slow-pointers/cycle-start (short): 5 beats, 1 predict pause(s), est. 111.6 s (1:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               62     24.5   
s02a      Phase 1: the race          1–6               47     18.7   
s02b      Phase 1: the race          7–12              49     19.5   
s03a      Phase 2: reset             13–13             51     25.2   13 speed-after-reset
s04a      The cycle start            14–16             60     23.7   

chapters: The problem [0–0] · Phase 1: the race [1–12] · Phase 2: reset [13–13] · The cycle start [14–16]

PASS
```
### fast-and-slow-pointers (lesson)
```
fast-and-slow-pointers (lesson): 12 beats, 1 predict pause(s), est. 288.5 s (4:49) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 70     27.6   
s01b      The question               —                 56     22.2   
s01c      The question               —                 54     21.4   
s02a      The picture                —                 66     26.0   
s02b      The picture                —                 42     16.8   
s03a      Watch it run               0–3               71     33.0   3 meet-or-null
s03b      Watch it run               4–8               53     21.0   
s03c      Watch it run               9–10              61     24.1   
s04a      Recognise it               —                 62     24.5   
s05a      Traps                      —                 52     20.6   
s06a      Cost                       —                 67     26.4   
s07a      Your turn                  —                 63     24.9   

chapters: The question [—] · The picture [—] · Watch it run [0–10] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
Verified (search summaries only; WebFetch not used): cycle detection used for infinite loops and PRNG testing, Pollard's rho as a cousin, middle-finding used by merge sort on linked lists. Dropped: Floyd attribution (sources say it may be a misattribution), discrete-log claim (secondary source only). Details in `films/_lessons/fast-and-slow-pointers/research.md`.

## Issues
- Checker limitation: negative values spoken as "minus 4" are seen as "4"; the checker's scene pool ignores linked-list node values (no `cells`), so node values on page beats and list values in frame 0 needed `numbers_ok` entries (e.g. "4" justified through gauge max in the cycle short, or `shape.scene.nodes`, whose ids "n4" give 4 incidentally).
- Linked-list scenes: `scenePool` reads `cells/pointers[].index`, not `nodes`; pointer targets are ids so no numbers are checked from them.
- cycle-start trace frames 1,3,4,6,7,9,10 carry a `predict` field though `predicts` lists only frames 13 and 14 (tags from the cycle track); only listed ones were used.
- The checker requires every shown frame to carry a cue, which forced one-lap-per-sentence compression in cycle-start; all 17 frames are shown.
