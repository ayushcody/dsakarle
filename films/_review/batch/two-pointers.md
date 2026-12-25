# Gate 1: two-pointers batch

Lengths from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s air per beat, +5 s per predict hold). All four films PASS.

| Film | The idea (one line) | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| two-pointers/pair-sum | Each step drops one end that can never be in the answer, so one pass finds the pair. | The problem [0–0] · Close in from both ends [1–5] · Drop and move [6–10] · The pair [11–13] | 1:40 (99.9 s) | frame 5, `which-pointer-moves`: "Sum is 19, target is 18. Which pointer moves?" (Move left / Move right) |
| two-pointers/dedupe | slow marks the unique prefix, fast reads ahead; copy only new numbers, in place. | The problem [0–0] · Read and compare [1–3] · Write or skip [4–22] · The answer [23–23] | 1:56 (115.5 s) | frame 3, `write-or-skip`: "slow is on 0, fast just read 1. Write it or skip it?" |
| two-pointers/container-water | Water is capped by the shorter wall, so always move the shorter wall inward. | The problem [0–0] · Measure the first one [1–2] · Move the shorter wall [3–24] · The most water [25–25] | 1:52 (111.6 s) | frame 2, `which-pointer-moves`: "Left wall is 1, right wall is 7. Which pointer moves?" |
| two-pointers (lesson) | Sorted order makes every end safe to drop, so a pair is found in one O(n) pass. | The question [—] · The picture [—] · Watch it run [0–13] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:56 (295.9 s) | frame 5 of `converging`, `which-pointer-moves`: "Sum is 19, target is 18. Which pointer moves?" |

## two-pointers/pair-sum

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 22.6 | Here are seven prices, sorted from cheapest to priciest: 1, 2, 4, 6, 8, 10, 15. |
| s02a | Close in from both ends | 1–5 (predict at 5) | 29.1 | Add the ends: 1 plus 15 is 16. |
| s03a | Drop and move | 6–10 | 20.2 | Right moves. |
| s04a | The pair | 11–13 | 28.0 | Now 8 plus 10 is 18. |

## two-pointers/dedupe

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 24.9 | Here are ten numbers, sorted: 0, 0, 1, 1, 1, 2, 2, 3, 3, 4. |
| s02a | Read and compare | 1–3 (predict at 3) | 25.2 | fast moves to index 1 and reads 0. |
| s03a | Write or skip | 4–12 | 20.2 | Write it. |
| s03b | Write or skip | 13–22 | 20.6 | Fast-forward. |
| s04a | The answer | 23–23 | 24.5 | Done. |

## two-pointers/container-water

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 23.3 | Here are nine walls: 1, 8, 6, 2, 5, 4, 8, 3, 7. |
| s02a | Measure the first one | 1–2 (predict at 2) | 24.5 | The widest pair is 1 and 7, 8 apart. |
| s03a | Move the shorter wall | 3–5 | 24.5 | The left wall, 1, is shorter, so it goes. |
| s03b | Move the shorter wall | 6–24 | 21.8 | Now it fast-forwards. |
| s04a | The most water | 25–25 | 17.5 | The pointers met. |

## two-pointers (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 29.9 | You have an 18 dollar gift card and a shop's price list, sorted from cheapest to priciest: 1, 2, 4, 6, 8, 10, 15. |
| s01b | The question | — | 25.7 | Here's the idea. |
| s01c | The question | — | 16.8 | This isn't only for shopping. |
| s02a | The picture | — | 24.9 | Picture two friends at opposite ends of a bookshelf, with the books sorted from cheapest to priciest. |
| s02b | The picture | — | 19.9 | Now lay that over an array: 1, 2, 4, 6, 8, 10, 15. |
| s03a | Watch it run | 0–5 (predict at 5) | 32.2 | Let's run it with a target of 18. |
| s03b | Watch it run | 6–12 | 24.9 | Right moves. |
| s03c | Watch it run | 13–13 | 20.2 | Return 5 and 6: the positions of 8 and 10, counting from 1. |
| s04a | Recognise it | — | 26.4 | When do you reach for two pointers? |
| s05a | Traps | — | 26.4 | Watch for these traps. |
| s06a | Cost | — | 22.2 | What does it cost? |
| s07a | Your turn | — | 26.4 | Let's recap. |

## Checker output

```
two-pointers/pair-sum (short): 4 beats, 1 predict pause(s), est. 99.9 s (1:40) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               57     22.6   
s02a      Close in from both ends    1–5               61     29.1   5 which-pointer-moves
s03a      Drop and move              6–10              51     20.2   
s04a      The pair                   11–13             71     28.0   

chapters: The problem [0–0] · Close in from both ends [1–5] · Drop and move [6–10] · The pair [11–13]

PASS
```

```
two-pointers/dedupe (short): 5 beats, 1 predict pause(s), est. 115.5 s (1:56) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               63     24.9   
s02a      Read and compare           1–3               51     25.2   3 write-or-skip
s03a      Write or skip              4–12              51     20.2   
s03b      Write or skip              13–22             52     20.6   
s04a      The answer                 23–23             62     24.5   

chapters: The problem [0–0] · Read and compare [1–3] · Write or skip [4–22] · The answer [23–23]

PASS
```

```
two-pointers/container-water (short): 5 beats, 1 predict pause(s), est. 111.6 s (1:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               59     23.3   
s02a      Measure the first one      1–2               49     24.5   2 which-pointer-moves
s03a      Move the shorter wall      3–5               62     24.5   
s03b      Move the shorter wall      6–24              55     21.8   
s04a      The most water             25–25             44     17.5   

chapters: The problem [0–0] · Measure the first one [1–2] · Move the shorter wall [3–24] · The most water [25–25]

PASS
```

```
two-pointers (lesson): 12 beats, 1 predict pause(s), est. 295.9 s (4:56) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 76     29.9   
s01b      The question               —                 65     25.7   
s01c      The question               —                 42     16.8   
s02a      The picture                —                 63     24.9   
s02b      The picture                —                 50     19.9   
s03a      Watch it run               0–5               69     32.2   5 which-pointer-moves
s03b      Watch it run               6–12              63     24.9   
s03c      Watch it run               13–13             51     20.2   
s04a      Recognise it               —                 67     26.4   
s05a      Traps                      —                 67     26.4   
s06a      Cost                       —                 56     22.2   
s07a      Your turn                  —                 67     26.4   

chapters: The question [—] · The picture [—] · Watch it run [0–13] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
- Verified (corroboration, search summaries only; WebFetch not used): merging sorted lists with a pointer in each; palindrome check from both ends; Container With Most Water "move the shorter wall" argument and O(n)/O(1). Sources in each film's research.md.
- Dropped: real-world product uses and history of the technique (nothing checked); no claims beyond the site's own were kept in the shorts.

## Issues
- Checker rule-cue limitation: anchors containing symbols that cannot be spoken to match its normaliser (`done` in pair-sum "Return the positions (or [-1, -1])", `measure` in container-water "Area = shorter wall × width") cannot get an `r_<anchor>` cue; I did not cue them and did not edit the checker. The narration says the rule in plain words for `measure`.
- Fast-forward step counters ("step 13 to 22") cannot be spoken: the checker has no source for frame numbers, so the narration says "Fast-forward" and the counter is on-screen drawing only.
- Lesson film is 295.9 s, 4 s under the 300 s cap.
