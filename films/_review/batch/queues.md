# Batch review: queues

Estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict). All three PASS.

| Film | The idea | Chapters | Est. length | Predict pauses |
|---|---|---|---|---|
| queues/enqueue-dequeue | Move the markers, not the jobs: back wraps round with mod 6, full and empty lines refuse. | The problem [0–0] · Wrap and serve [1–3] · Fill the line [4–8] · Full line [9–10] | 1:58 (118.2 s) | frame 0 `where-back-goes` (enqueue 4, back at slot 5: which slot?); frame 9 `refused-or-ok` (6 of 6 slots, enqueue 6: goes in or refused?) |
| queues/window-max | A deque of indexes keeps only candidates, biggest at the front: pop smaller from the back, expire the front. | The problem [0–1] · Pop and push [2–5] · The front expires [6–13] · Fast-forward [14–21] · The answer [22–26] | 1:57 (117.0 s) | frame 1 `pop-back-or-keep` (3 arrives, back holds 1: pop or keep?) |
| queues | Nobody in the line moves, only front and back do; wrap with mod 6 keeps every step O(1). | The question [—] · The picture [—] · Watch it run [0–10] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:23 (262.6 s) | frame 0 of `circular`, `where-back-goes` (enqueue 4, back at slot 5: which slot?) |

## queues/enqueue-dequeue

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 (predict 0 where-back-goes) | 28.7 | Here is a line of people and a row of 6 slots to hold them. |
| s02a | Wrap and serve | 1–3 | 22.2 | Back becomes 5 plus 1, mod 6, which is 0. |
| s03a | Fill the line | 4–8 | 20.2 | Now a quick run. |
| s04a | Full line | 9–9 (predict 9 refused-or-ok) | 22.9 | Now the wrap. |
| s04b | Full line | 10–10 | 24.1 | Refused. |

## queues/window-max

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–1 (predict 1 pop-back-or-keep) | 32.6 | Eight numbers, and a window 3 wide. |
| s02a | Pop and push | 2–5 | 20.2 | Pop it. |
| s03a | The front expires | 6–13 | 23.3 | The window slides on. |
| s04a | Fast-forward | 14–21 | 19.1 | Fast-forward through the next few slides. |
| s05a | The answer | 22–26 | 21.8 | Last slide. |

## queues

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 26.8 | A printer has 20 jobs waiting. |
| s01b | The question | — | 20.6 | Here's the idea. |
| s01c | The question | — | 18.3 | Circular buffers like this show up inside real systems. |
| s02a | The picture | — | 25.3 | Picture a ticket counter. |
| s02b | The picture | — | 20.2 | Now lay the belt over an array of 6 slots, holding 8, 3, nothing, 2, 7, 5. |
| s03a | Watch it run | 0–0 (predict 0 where-back-goes) | 25.2 | Let's run it. |
| s03b | Watch it run | 1–8 | 19.9 | Back becomes 5 plus 1, mod 6, which is 0. |
| s03c | Watch it run | 9–10 | 20.2 | Enqueue 3 wraps to slot 0, which the dequeue freed. |
| s04a | Recognise it | — | 23.3 | When do you reach for a queue? |
| s05a | Traps | — | 21.0 | Watch for traps. |
| s06a | Cost | — | 20.6 | What does it cost? |
| s07a | Your turn | — | 21.0 | Let's recap. |

## Checker outputs

```
queues/enqueue-dequeue (short): 5 beats, 2 predict pause(s), est. 118.2 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               60     28.7   0 where-back-goes
s02a      Wrap and serve             1–3               56     22.2   
s03a      Fill the line              4–8               51     20.2   
s04a      Full line                  9–9               45     22.9   9 refused-or-ok
s04b      Full line                  10–10             61     24.1   

chapters: The problem [0–0] · Wrap and serve [1–3] · Fill the line [4–8] · Full line [9–10]

PASS
```

```
queues/window-max (short): 5 beats, 1 predict pause(s), est. 117.0 s (1:57) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–1               70     32.6   1 pop-back-or-keep
s02a      Pop and push               2–5               51     20.2   
s03a      The front expires          6–13              59     23.3   
s04a      Fast-forward               14–21             48     19.1   
s05a      The answer                 22–26             55     21.8   

chapters: The problem [0–1] · Pop and push [2–5] · The front expires [6–13] · Fast-forward [14–21] · The answer [22–26]

PASS
```

```
queues (lesson): 12 beats, 1 predict pause(s), est. 262.6 s (4:23) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 68     26.8   
s01b      The question               —                 52     20.6   
s01c      The question               —                 46     18.3   
s02a      The picture                —                 64     25.3   
s02b      The picture                —                 51     20.2   
s03a      Watch it run               0–0               51     25.2   0 where-back-goes
s03b      Watch it run               1–8               50     19.9   
s03c      Watch it run               9–10              51     20.2   
s04a      Recognise it               —                 59     23.3   
s05a      Traps                      —                 53     21.0   
s06a      Cost                       —                 52     20.6   
s07a      Your turn                  —                 53     21.0   

chapters: The question [—] · The picture [—] · Watch it run [0–10] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
- Verified (search summaries only): circular buffers as FIFO in audio, serial and network drivers (lesson s01c); `list.pop(0)` vs deque (lesson s05a, site already says it); monotonic deque O(n) (site already says it). URLs in each film's research.md.
- Dropped: print spoolers as real queues or ring buffers (not confirmed).

## Issues
- Checker rule-cue match (`r_<anchor>`) requires the literal anchor text. Anchors `init`, `enqueue`, `dequeue` for queues/enqueue-dequeue contain `=` and `%`, which a TTS voice reads badly, so no r_ cues for those three; the film says "5 plus 1, mod 6". r_full and r_empty are used.
- Checker counts number words, so "one", "two" in prose (e.g. "next one", "one side") trip the pool check; rewritten, not allow-listed.
- No short exceeded 120 s (118.2 s and 117.0 s).
- Schema note: the lesson film has no learner character; on_screen text must avoid numbers not in frames (checked too).
