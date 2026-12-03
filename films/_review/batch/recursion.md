# Gate 1: recursion batch (5 films)

Estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s air per beat, +5 s per predict hold). All five PASS. Lesson-film frame ranges are of the `factorial` track (12 frames, 0-11); "—" means a page beat with no tracer frames. The subsets short is filmed once and serves both the `subsets` and `prune` lesson tracks (it uses the no-limit preset).

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| recursion (lesson) | A problem that contains a smaller copy of itself: solve one step, trust the smaller call, make sure some call stops. | The question [—] · The picture [—] · Watch it run [0–11] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:42 (281.6 s) | frame 6, `base-case-yet`: "fact(1) was just called. Is it the base case, or does it call itself again?" (Recurse: call fact(n - 1) / Base case: return 1) |
| recursion/factorial | Calls go down until the base case, then answers come back up the stack. | The problem [0–0] · Calls go down [1–6] · Answers come back [7–10] · The answer [11–11] | 1:56 (115.9 s) | frame 6, `base-case-yet`: "fact(1) was just called. Is it the base case, or does it call itself again?" (Recurse: call fact(n - 1) / Base case: return 1) |
| recursion/subsets | For each number choose it, explore, unchoose it, then skip it: every subset is a leaf. | The problem [0–0] · Go deep [1–7] · Back out and skip [8–19] · Every subset [36–37] | 1:54 (114.0 s) | frame 7, `what-unchoose-does`: "Everything under "take 3" has returned and path is [1,2,3]. What does unchoose do to the path?" (Remove 3 (the last choice) / Empty the whole path / Add the next number) |
| recursion/n-queens | Place a queen, check, and when a row has no safe square, remove the previous queen and try the next column. | The problem [0–0] · Place and check [1–18] · Backtrack [19–44] · The solution [57–65] | 1:57 (117.2 s) | frame 18, `backtrack-or-continue`: "Column 3 is attacked. Row 2 has no columns left to try. What happens next?" (Try the next column / Backtrack to the row above) |
| recursion/fib-memo | Save each answer in a shared memo so no call is solved twice: 9 calls instead of 15. | The problem [0–0] · Fill the memo [6–12] · A hit [13–20] · The answer [21–21] | 1:59 (119.0 s) | frame 16, `in-memo`: "fib(2) was just called. Is fib(2) already in the memo?" (Yes, it is saved / No, not yet) |

## recursion (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 26.8 | A set of Russian dolls is closed. |
| s01b | The question | — | 20.6 | The tiniest doll says, just me, 1. |
| s01c | The question | — | 19.9 | You meet this whenever a thing contains a smaller copy of itself, like brackets inside brackets. |
| s02a | The picture | — | 28.4 | Picture a stack of sticky notes on your desk, a note for every task you have started but not finished. |
| s02b | The picture | — | 16.8 | Here is that picture for fact of 3. |
| s03a | Watch it run | 0–6 (predict at 6) | 30.7 | Let's run fact of 4. |
| s03b | Watch it run | 7–11 | 22.2 | It answers. |
| s04a | Watch it run | — | 19.1 | The lesson has more runs, each in its own short. |
| s05a | Recognise it | — | 26.0 | Reach for recursion when the problem asks for all subsets, permutations or arrangements, or when each step has a few options you can undo. |
| s06a | Traps | — | 24.5 | Watch for traps. |
| s07a | Cost | — | 26.8 | What does it cost? |
| s08a | Your turn | — | 19.9 | Let's recap. |

## recursion/factorial

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 21.0 | What is fact of 4? |
| s02a | Calls go down | 1–6 (predict at 6) | 34.1 | It checks: 4 is not 1 or less, so it is not the base case. |
| s03a | Answers come back | 7–8 | 17.1 | It answers. |
| s03b | Answers come back | 9–10 | 21.0 | Fact of 2 gets 1 back, so it returns 2 times 1, which is 2. |
| s04a | The answer | 11–11 | 22.6 | Last, fact of 4 gets 6 back and returns 4 times 6, which is 24. |

## recursion/subsets

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 21.8 | Here are three numbers: 1, 2, 3. |
| s02a | Go deep | 1–7 (predict at 7) | 27.6 | Choose 1, so the path is 1. |
| s03a | Back out and skip | 8–12 | 18.3 | It removes 3, the last choice, so the path is 1, 2 again. |
| s03b | Back out and skip | 13–19 | 17.5 | Fast forward. |
| s04a | Every subset | 36–37 | 28.8 | Skipping 1 repeats the dance on 2 and 3, so jump to the end. |

## recursion/n-queens

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 19.5 | Place 4 queens on a 4 by 4 board so that none attacks another. |
| s02a | Place and check | 1–9 | 16.0 | Row 0, try column 0. |
| s02b | Place and check | 15–18 (predict at 18) | 21.0 | Fast forward to row 2. |
| s03a | Backtrack | 19–22 | 17.9 | Backtrack. |
| s03b | Backtrack | 41–44 | 18.7 | Fast forward. |
| s04a | The solution | 57–65 | 24.1 | Fast forward. |

## recursion/fib-memo

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 23.0 | Let's compute fib of 5, where each number is the sum of the numbers just before it. |
| s02a | Fill the memo | 6–12 | 24.1 | Fast forward. |
| s03a | A hit | 13–16 (predict at 16) | 27.2 | Back up the stack. |
| s03b | A hit | 17–20 | 22.2 | Yes! |
| s04a | The answer | 21–21 | 22.6 | Fib of 5 is 3 plus 2, which is 5. |

## Checker outputs

### recursion (lesson)
```
recursion (lesson): 12 beats, 1 predict pause(s), est. 281.6 s (4:42) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 68     26.8   
s01b      The question               —                 52     20.6   
s01c      The question               —                 50     19.9   
s02a      The picture                —                 72     28.4   
s02b      The picture                —                 42     16.8   
s03a      Watch it run               0–6               65     30.7   6 base-case-yet
s03b      Watch it run               7–11              56     22.2   
s04a      Watch it run               —                 48     19.1   
s05a      Recognise it               —                 66     26.0   
s06a      Traps                      —                 62     24.5   
s07a      Cost                       —                 68     26.8   
s08a      Your turn                  —                 50     19.9   

chapters: The question [—] · The picture [—] · Watch it run [0–11] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

### recursion/factorial
```
recursion/factorial (short): 5 beats, 1 predict pause(s), est. 115.9 s (1:56) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               53     21.0   
s02a      Calls go down              1–6               74     34.1   6 base-case-yet
s03a      Answers come back          7–8               43     17.1   
s03b      Answers come back          9–10              53     21.0   
s04a      The answer                 11–11             57     22.6   

chapters: The problem [0–0] · Calls go down [1–6] · Answers come back [7–10] · The answer [11–11]

PASS
```

### recursion/subsets
```
recursion/subsets (short): 5 beats, 1 predict pause(s), est. 114.0 s (1:54) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               55     21.8   
s02a      Go deep                    1–7               57     27.6   7 what-unchoose-does
s03a      Back out and skip          8–12              46     18.3   
s03b      Back out and skip          13–19             44     17.5   
s04a      Every subset               36–37             73     28.8   

chapters: The problem [0–0] · Go deep [1–7] · Back out and skip [8–19] · Every subset [36–37]
WARN  beat s04a: skips frames 20–35 of trace

PASS
```

### recursion/n-queens
```
recursion/n-queens (short): 6 beats, 1 predict pause(s), est. 117.2 s (1:57) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               49     19.5   
s02a      Place and check            1–9               40     16.0   
s02b      Place and check            15–18             40     21.0   18 backtrack-or-continue
s03a      Backtrack                  19–22             45     17.9   
s03b      Backtrack                  41–44             47     18.7   
s04a      The solution               57–65             61     24.1   

chapters: The problem [0–0] · Place and check [1–18] · Backtrack [19–44] · The solution [57–65]
WARN  beat s02b: skips frames 10–14 of trace
WARN  beat s03b: skips frames 23–40 of trace
WARN  beat s04a: skips frames 45–56 of trace

PASS
```

### recursion/fib-memo
```
recursion/fib-memo (short): 5 beats, 1 predict pause(s), est. 119.0 s (1:59) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               58     23.0   
s02a      Fill the memo              6–12              61     24.1   
s03a      A hit                      13–16             56     27.2   16 in-memo
s03b      A hit                      17–20             56     22.2   
s04a      The answer                 21–21             57     22.6   

chapters: The problem [0–0] · Fill the memo [6–12] · A hit [13–20] · The answer [21–21]
WARN  beat s02a: skips frames 1–5 of trace

PASS
```

## Research
Verified (WebSearch summaries only; WebFetch not usable here, so reviewers should open the URLs in each research.md once):
- Recursive descent parsers use mutually recursive procedures for nested expressions (Wikipedia, Crafting Interpreters).
- CPython default recursion limit is 1000 (RealPython, nkmk.me); the site already says "around a thousand".
- Recursive factorial is O(n) time and O(n) space via stack depth (HKU notes, GeeksforGeeks, Runestone).
Dropped: directory-traversal use (unverified); "exactly two solutions for 4 queens" (no source); N-Queens history and 8-queens counts (verified in search but cut for length); "far fewer boards than brute force" (cut for length).

## Issues, workarounds and notes
- Over 120 s: none. n-queens needed heavy fast-forwarding (frames 10-14, 23-40, 45-56 skipped, with `Fast forward` narration) to reach 117 s; the checker warns on skipped frames, as intended.
- Checker limitation (rule cues): `r_<anchor>` needs the narration to contain the anchor text, so anchors with symbols (`n <= 1`, `fact(n - 1)`, `n × smaller`, `Explore: recurse on i + 1`, `Skip: recurse on i + 1 without it`, `Memo[k] = a + b`) cannot be spoken naturally; I used only speakable rule cues (`r_base`, `r_choose`, `r_unchoose`, `r_conflict`, `r_unplace`, `r_hit`) and described the others in words.
- Checker limitation (numbers): `scenePool` does not harvest call-tree `calls`/`stack` or composite `parts` (grids, memo arrays), so numbers appear only via `say`, `vars`, `gauge`; the still beat (`lesson:shape.scene`) needed `numbers_ok` entries pointing at call labels. Step numbers for fast-forward ("step 13 to 19") are therefore not shown on screen.
- Checker: `numbers_ok` with a path like `trace:frames.3.say` works for numbers in skipped frames (used in fib-memo and n-queens).
- Number words are scanned too (the word "one" counts as 1), so narration avoids "one" and "two" unless the number is in the beat's frames.
- Doc mismatch: storyboard.md says a predict is for "the step i -> i+1" and `numbers_ok` entries are objects with `why`/`from`; the checker header also allows plain strings. No schema conflict found otherwise.
- The factorial short and the lesson's main run both pause at frame 6 (`base-case-yet`). The memoization lesson track and fib-memo short share the identical trace.
- Lesson film: no learner character; other tracks get a single page beat (s04a) without frames.
