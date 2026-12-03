# Batch: sliding-window (min-len-target, longest-unique)

Lengths are from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict hold). Both PASS.

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| sliding-window/min-len-target | Grow until the sum reaches the target, then shrink from the left to find a shorter window. | The problem [0] · Grow until big enough [1–7] · Shrink and expand [8–27] · The shortest one [28] | 1:59 (119.0 s) | frame 7, `expand-or-shrink`: "Sum is 8, target is 7. Expand or shrink?" (answer: shrink from the left) |
| sliding-window/longest-unique | Keep a set of the letters in the window; if the next letter is inside, drop from the left until it is free. | The problem [0] · Grow while new [1–10] · Shrink until free [11–35, skips 15–24] · The longest one [36–39] | 1:52 (111.6 s) | frame 10, `expand-or-shrink`: "Next letter is 'a'. Is it already in the window — expand or shrink?" (answer: shrink from the left) |

## sliding-window/min-len-target

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 24.9 | Here are six numbers: 2, 3, 1, 2, 4, 3. |
| s02a | Grow until big enough | 1–7 (predict at 7) | 28.3 | Right adds 2, and the window is 2. |
| s03a | Shrink and expand | 8–11 | 16.0 | It's big enough, so record it, then shrink. |
| s03b | Shrink and expand | 12–27 (fast-forward) | 29.9 | Now it speeds up. |
| s04a | The shortest one | 28–28 | 19.9 | Done. |

## sliding-window/longest-unique

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 21.8 | Which stretch of this word has no repeated letter, and how long can it be? |
| s02a | Grow while new | 1–10 (predict at 10) | 28.0 | Is a already in the window? |
| s03a | Shrink until free | 11–14 | 19.1 | Yes, so drop a from the left, and take it out of the set. |
| s03b | Shrink until free | 25–35 (skips 15–24) | 20.2 | Skip ahead: c and b repeat that same drop, add, tie. |
| s04a | The longest one | 36–39 | 22.6 | One last b is free, so it joins, and length 1 is shorter than the best. |

## Checker output

```
sliding-window/min-len-target (short): 5 beats, 1 predict pause(s), est. 119.0 s (1:59) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               63     24.9   
s02a      Grow until big enough      1–7               59     28.3   7 expand-or-shrink
s03a      Shrink and expand          8–11              40     16.0   
s03b      Shrink and expand          12–27             76     29.9   
s04a      The shortest one           28–28             50     19.9   

chapters: The problem [0–0] · Grow until big enough [1–7] · Shrink and expand [8–27] · The shortest one [28–28]

PASS

sliding-window/longest-unique (short): 5 beats, 1 predict pause(s), est. 111.6 s (1:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               55     21.8   
s02a      Grow while new             1–10              58     28.0   10 expand-or-shrink
s03a      Shrink until free          11–14             48     19.1   
s03b      Shrink until free          25–35             51     20.2   
s04a      The longest one            36–39             57     22.6   

chapters: The problem [0–0] · Grow while new [1–10] · Shrink until free [11–35] · The longest one [36–39]
WARN  beat s03b: skips frames 15–24 of trace

PASS
```

## Research
- Verified on the web: none needed. Neither short makes a claim the site does not already make (see each `research.md`).
- Dropped: nothing.

## Issues
- min-len-target sits at 119 s, close to the 120 s cap; any added word will fail the length check.
- longest-unique skips frames 15–24 (the checker warns, by design); narrated as "Skip ahead". Only one predict per film; the `new-best` predicts are left to the Stage.
- No checker bugs found.
