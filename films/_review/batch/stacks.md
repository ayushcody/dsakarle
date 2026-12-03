# Batch review: stacks (4 shorts + lesson film)

Lengths from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s air per beat, +5 s per predict hold). All five PASS. Frame ranges are tracer frames; "—" = page beat with no frames.

## Gate 1 table

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| stacks/push-pop | Only the top is reachable: push adds, pop and peek read there, and popping an empty stack is an underflow. | The problem [0–0] · Push [1–4] · Pop and peek [5–8] · Pop too far [9–12] | 1:52 (111.6 s) | frame 4 `what-pops` ("The stack holds 3, 7. Next is pop. Which value comes off?": 7 / 3); frame 10 `pop-empty` ("The stack is empty and the next operation is pop. What happens?": It returns 0 / It reports an underflow) |
| stacks/valid-parentheses | Push every opener, and each closer must match the top: the newest opener is always the one to close. | The problem [0–0] · Push the openers [1–3] · Match and pop [4–12] · Valid [13–13] | 1:44 (103.9 s) | frame 3 `push-or-pop` ("The next character is ). Do we push it, or pop the top?") |
| stacks/next-greater | Keep days still waiting on a stack; a warmer day pops every cooler day on top and each pop is an answer. | The problem [0–0] · Push and pop [1–8] · Days that stay [9–17] · The big warm-up [18–25] | 1:58 (118.2 s) | frame 8 `pop-or-stay` ("Day 3 is 71. The top of the stack, day 2, is 75. Does day 2 pop, or stay?") |
| stacks/largest-rectangle | Keep bars in rising height; a shorter bar closes the taller ones, and a height-0 sentinel closes the rest. | The problem [0–0] · Pop a short bar [1–3] · Measure and climb [4–15] · Close what is left [16–26] · The best one [27–30] | 1:58 (117.8 s) | frame 3 `rect-width` ("Bar 0 (height 2) just popped. How wide is the tallest rectangle that uses its full height?": 2 / 3 / 1) |
| stacks | The last item in is the first out, so a stack answers "what was the newest thing?" with nothing to search. | The question [—] · The picture [—] · Watch it run [0–12] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:48 (288.3 s) | frame 4 of `push-pop`, `what-pops` ("The stack holds 3, 7. Next is pop. Which value comes off?": 7 / 3) |

## stacks/push-pop

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 26.8 | Here is a stack: a pile where you can only touch the top. |
| s02a | Push | 1–4 | 24.5 | Push 3. |
| s03a | Pop and peek | 5–8 | 16.8 | Pop takes the top, so 7 comes off, and 3 is the top again. |
| s04a | Pop too far | 9–10 | 21.8 | Pop again: 1 was on top, so 1 comes off. |
| s04b | Pop too far | 11–12 | 21.8 | It reports an underflow. |

## stacks/valid-parentheses

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 23.3 | Here is a string of brackets: curly, square, round, nested. |
| s02a | Push the openers | 1–3 | 23.3 | Curly opens, so it goes on the stack. |
| s03a | Match and pop | 4–9 | 18.3 | Pop. |
| s03b | Match and pop | 10–12 | 17.5 | Then a round opener arrives. |
| s04a | Valid | 13–13 | 21.4 | The string ends and the stack is empty, so the answer is true. |

## stacks/next-greater

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 26.4 | Here are eight daily temperatures: 73, 74, 75, 71, 69, 72, 76, 73. |
| s02a | Push and pop | 1–8 | 31.0 | Push day 0, 73. |
| s03a | Days that stay | 9–17 | 24.9 | Stay. |
| s04a | The big warm-up | 18–23 | 16.4 | Day 6 is 76. |
| s04b | The big warm-up | 24–25 | 19.5 | So push day 7 too. |

## stacks/largest-rectangle

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 25.7 | Here are six bars, heights 2, 1, 5, 6, 2, 3. |
| s02a | Pop a short bar | 1–3 | 22.9 | Push bar 0, height 2. |
| s03a | Measure and climb | 4–15 | 27.6 | Width 1 times height 2 is 2, so best is 2. |
| s04a | Close what is left | 16–26 | 20.6 | Bar 4 is 2, not shorter than 1: push bar 4. |
| s05a | The best one | 27–30 | 21.0 | Shorter than 1, so pop bar 1. |

## stacks

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 21.0 | You type a word, delete a line, paste a block. |
| s01b | The question | — | 22.2 | Think about what undo needs: the newest action, then the next newest, and so on. |
| s01c | The question | — | 17.5 | Stacks hide in more places than undo. |
| s02a | The picture | — | 24.1 | Picture a pile of clean plates in a canteen. |
| s02b | The picture | — | 19.5 | Now lay that over a stack. |
| s03a | Watch it run | 0–4 | 25.2 | Let's run a stack through a few operations. |
| s03b | Watch it run | 5–10 | 17.5 | Pop takes the top, so 7 comes off, and 3 is the top again. |
| s03c | Watch it run | 11–12 | 17.1 | One more pop, on an empty stack. |
| s03d | Watch it run | — | 17.9 | The lesson has more short films. |
| s04a | Recognise it | — | 26.8 | When do you reach for a stack? |
| s05a | Traps | — | 24.5 | Watch for these traps. |
| s06a | Cost | — | 29.5 | What does it cost? |
| s07a | Your turn | — | 25.3 | Let's recap. |

## Checker output

### push-pop (short)

```
stacks/push-pop (short): 5 beats, 2 predict pause(s), est. 111.6 s (1:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               68     26.8   
s02a      Push                       1–4               49     24.5   4 what-pops
s03a      Pop and peek               5–8               42     16.8   
s04a      Pop too far                9–10              42     21.8   10 pop-empty
s04b      Pop too far                11–12             55     21.8   

chapters: The problem [0–0] · Push [1–4] · Pop and peek [5–8] · Pop too far [9–12]

PASS
```

### valid-parentheses (short)

```
stacks/valid-parentheses (short): 5 beats, 1 predict pause(s), est. 103.9 s (1:44) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               59     23.3   
s02a      Push the openers           1–3               46     23.3   3 push-or-pop
s03a      Match and pop              4–9               46     18.3   
s03b      Match and pop              10–12             44     17.5   
s04a      Valid                      13–13             54     21.4   

chapters: The problem [0–0] · Push the openers [1–3] · Match and pop [4–12] · Valid [13–13]

PASS
```

### next-greater (short)

```
stacks/next-greater (short): 5 beats, 1 predict pause(s), est. 118.2 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               67     26.4   
s02a      Push and pop               1–8               66     31.0   8 pop-or-stay
s03a      Days that stay             9–17              63     24.9   
s04a      The big warm-up            18–23             41     16.4   
s04b      The big warm-up            24–25             49     19.5   

chapters: The problem [0–0] · Push and pop [1–8] · Days that stay [9–17] · The big warm-up [18–25]

PASS
```

### largest-rectangle (short)

```
stacks/largest-rectangle (short): 5 beats, 1 predict pause(s), est. 117.8 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               65     25.7   
s02a      Pop a short bar            1–3               45     22.9   3 rect-width
s03a      Measure and climb          4–15              70     27.6   
s04a      Close what is left         16–26             52     20.6   
s05a      The best one               27–30             53     21.0   

chapters: The problem [0–0] · Pop a short bar [1–3] · Measure and climb [4–15] · Close what is left [16–26] · The best one [27–30]

PASS
```

### stacks (lesson)

```
stacks (lesson): 13 beats, 1 predict pause(s), est. 288.3 s (4:48) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 53     21.0   
s01b      The question               —                 56     22.2   
s01c      The question               —                 44     17.5   
s02a      The picture                —                 61     24.1   
s02b      The picture                —                 49     19.5   
s03a      Watch it run               0–4               51     25.2   4 what-pops
s03b      Watch it run               5–10              44     17.5   
s03c      Watch it run               11–12             43     17.1   
s03d      Watch it run               —                 45     17.9   
s04a      Recognise it               —                 68     26.8   
s05a      Traps                      —                 62     24.5   
s06a      Cost                       —                 75     29.5   
s07a      Your turn                  —                 64     25.3   

chapters: The question [—] · The picture [—] · Watch it run [0–12] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
- Verified (lesson film, web search, see `films/_lessons/stacks/research.md`): editors commonly keep an undo stack and a redo stack (K-State CIS 300, Qt QUndoStack, Loro docs); the call stack stores return addresses and recursion uses it (Wikipedia, UVM, Baeldung).
- Shorts: no claims beyond the site's own text, so no outside sources needed.
- Dropped: "browser back button is a stack" (real browsers use a history list with an index; unchecked); who invented the stack (history unchecked); Java ArrayDeque vs Stack advice (site claim, cut for length only).
- WebFetch was not used (blocked for most hosts); verification rests on WebSearch summaries. Open the URLs once before sign-off.

## Issues
1. **Checker bug (composite scenes):** `scenePool` in `check-storyboard.mjs` only reads `scene.cells`, `window`, `pointers`, `marks`, `annotations` at the top level. The valid-parentheses, next-greater and largest-rectangle scenes are `composite` (cells live in `parts[].scene`), so array values such as 73, 74, 75 or heights 2, 1, 5, 6 are reported as "not in this beat's frames". Stack `items` are never harvested either (so lesson `shape.scene` items need `numbers_ok`). Worked around with `numbers_ok` pointing at `trace:preset.value.temps` / `heights` (and `lesson:shape.scene.items`), not edited. Fix: recurse into `parts[].scene` and add `items` / `incoming.value`.
2. **Brief vs checker length:** the brief allows up to 150 s for long tracers, but the checker fails a short over 120 s. largest-rectangle first came in at 148.6 s with 7 beats; I merged beats and tightened the narration to 117.8 s with all 31 frames shown, so no short is over 120 s. Lesson film is 288.3 s (4:48), close to the 300 s cap.
3. **Rule-cue limits:** anchors containing symbols cannot be cued naturally, since `ruleNorm` strips `=` and `x` (largest-rectangle `init` "best = 0" and `measure` "Width x height"). Left uncued (the rules are said in the narration, but without an `r_` cue). `r_init`/`r_measure` could be handled by mapping symbols to words in `ruleNorm`.
4. **Frame `say` text:** next-greater and largest-rectangle narration is deliberately terse (a cue per frame); check TTS pace at voice time.
5. Lesson film uses the first track (`push-pop`) as `main_track`, though the lesson template/pseudocode is valid-parentheses; the other three tracks are one sentence in s03d, with no frames.
