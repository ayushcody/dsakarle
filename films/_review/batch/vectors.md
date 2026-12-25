# Batch review: vectors

| Film | The idea | Chapters | Est. length | Predict pauses |
|---|---|---|---|---|
| vectors/push-back (short) | Most pushes are one write; a full vector doubles and copies once, so pushes average O(1). | The problem [0] · Free slots [1–9] · Grow and copy [10–16] · The cost [17–19] | 1:56 (116.0 s) | frame 9, `room-or-resize`: "Size 4, capacity 4. Push 9 — what happens?" (Write it straight in / Grow to capacity 8, copy, then write) |
| vectors/pop-back (short) | A pop only lowers size; the vector shrinks to half only when size falls to a quarter of capacity. | The problem [0] · Pop, check, keep [1–9] · Shrink and copy [10–16] · The cost [17–19] | 1:57 (116.8 s) | frame 9, `shrink-or-keep`: "After this pop: size 4, capacity 16. Does the vector shrink?" |
| vectors (lesson) | A full vector moves to a block twice as big and copies once; that buys free slots, so push is amortised O(1). | The question [—] · The picture [—] · Watch it run [push 0–19, with gaps] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:47 (287.1 s) | frame 9 of `push`, `room-or-resize` |

## vectors/push-back

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 16.8 | A vector keeps its numbers in one block. |
| s02a | Free slots | 1–6 | 17.1 | Push 7. |
| s02b | Free slots | 7–9 (predict at 9) | 23.7 | Push 8: size 3, capacity 4. |
| s03a | Grow and copy | 10–10 | 17.5 | No free slot. |
| s03b | Grow and copy | 11–16 | 21.8 | Only the stored numbers move. |
| s04a | The cost | 17–19 | 19.1 | Push 2 is easy again: a free slot, one write, size 6. |

## vectors/pop-back

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 18.7 | A vector holds 9 numbers in 16 slots. |
| s02a | Pop, check, keep | 1–6 | 24.1 | Pop 5: size drops to 8. |
| s02b | Pop, check, keep | 7–9 (predict at 9) | 21.8 | Pop 8: size 5. |
| s03a | Shrink and copy | 10–11 | 17.1 | It shrinks. |
| s03b | Shrink and copy | 12–16 | 16.4 | Four numbers move. |
| s04a | The cost | 17–19 | 19.9 | Pop 4: size drops to 3. |

## vectors (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 21.8 | Python's list dot append feels instant. |
| s01b | The question | — | 24.5 | Here's the answer. |
| s01c | The question | — | 18.7 | You use this every day. |
| s02a | The picture | — | 24.5 | Picture a family in a flat where you can't knock through the walls. |
| s02b | The picture | — | 19.1 | Here's the picture. |
| s03a | Watch it run | 0–2 | 16.8 | Let's push 6 numbers into capacity 4. |
| s03b | Watch it run | 7–9 (predict at 9) | 21.0 | Skip ahead. |
| s03c | Watch it run | 10–16 | 24.1 | No free slot, so the vector must move. |
| s03d | Watch it run | 19–19 | 20.2 | In the end, 6 pushes cost 4 copies in total, under 2 times 6, so a push is big O of 1 on average. |
| s04a | Recognise it | — | 29.1 | When do you reach for a vector. |
| s05a | Traps | — | 23.0 | Two traps. |
| s06a | Cost | — | 21.4 | What does it cost. |
| s07a | Your turn | — | 23.0 | Let's recap. |

## Checker output

```
vectors/push-back (short): 6 beats, 1 predict pause(s), est. 116.0 s (1:56) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               42     16.8   
s02a      Free slots                 1–6               43     17.1   
s02b      Free slots                 7–9               47     23.7   9 room-or-resize
s03a      Grow and copy              10–10             44     17.5   
s03b      Grow and copy              11–16             55     21.8   
s04a      The cost                   17–19             48     19.1   

chapters: The problem [0–0] · Free slots [1–9] · Grow and copy [10–16] · The cost [17–19]

PASS
```

```
vectors/pop-back (short): 6 beats, 1 predict pause(s), est. 117.9 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               47     18.7   
s02a      Pop, check, keep           1–6               61     24.1   
s02b      Pop, check, keep           7–9               42     21.8   9 shrink-or-keep
s03a      Shrink and copy            10–11             43     17.1   
s03b      Shrink and copy            12–16             41     16.4   
s04a      The cost                   17–19             50     19.9   

chapters: The problem [0–0] · Pop, check, keep [1–9] · Shrink and copy [10–16] · The cost [17–19]

PASS
```

```
vectors (lesson): 13 beats, 1 predict pause(s), est. 287.1 s (4:47) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 55     21.8   
s01b      The question               —                 62     24.5   
s01c      The question               —                 47     18.7   
s02a      The picture                —                 62     24.5   
s02b      The picture                —                 48     19.1   
s03a      Watch it run               0–2               42     16.8   
s03b      Watch it run               7–9               40     21.0   9 room-or-resize
s03c      Watch it run               10–16             61     24.1   
s03d      Watch it run               19–19             51     20.2   
s04a      Recognise it               —                 74     29.1   
s05a      Traps                      —                 58     23.0   
s06a      Cost                       —                 54     21.4   
s07a      Your turn                  —                 58     23.0   

chapters: The question [—] · The picture [—] · Watch it run [0–19] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]
WARN  beat s03b: skips frames 3–6 of push
WARN  beat s03d: skips frames 17–18 of push

PASS
```

## Research
Verified (search snippets only): doubling gives amortised O(1) (Wikipedia Dynamic array; CMU 15-451 lecture 7). Dropped: per-library growth factors (not narrated). All other claims are the site's own (lesson.json).

## Issues
- Checker requires `r_<anchor>` phrases to match the anchor text exactly after dropping symbols. Anchors containing symbols (push `room` "(size < capacity)", `write` "size + 1"; pop `check` "size ≤ capacity ÷ 4") cannot be said naturally, so those rules have no `r_` cue (not a checker bug, a limit).
- Both shorts keep 1 predict (not 2) to fit 120 s; the `copies` predicts (push frame 10, pop frame 11) are told as plain narration instead.
- Lesson film skips push frames 3–6 and 17–18 (warnings only).
