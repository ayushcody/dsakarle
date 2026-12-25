# Batch review: searching

Estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s/beat, +5 s per predict). All three PASS.

| Film | The idea | Chapters | Est. length | Predict pauses |
|---|---|---|---|---|
| searching/rotated-search (short) | A rotated list always has one sorted half around mid: find it, then ask if the target is inside. | The problem [0–0] · Which half is sorted [1–5] · Narrow in [6–12] · Found it [13–13] | 1:57 (116.7 s) | frame 2, `which-half-sorted`: "nums[lo] = 6 > nums[mid] = 1. Which half is sorted?" (Left half / Right half) |
| searching/rotated-min (short) | Compare mid with the last cell: bigger means the drop is to the right, smaller means mid may be the minimum. | The problem [0–0] · The yardstick [1–5] · Narrow in [6–9] · The minimum [10–10] | 1:57 (117.4 s) | frame 1, `min-side`: "nums[mid] = 7 and nums[hi] = 2. Where is the minimum?" (Right of mid / At mid or to its left) |
| searching (lesson) | The question is the same; the storage decides the search: scan raw data, halve sorted data, jump with a hash, keep order with a balanced tree. | The question [—] · The picture [—] · Watch it run [0–13] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:48 (288.2 s) | frame 2 of `search`, `which-half-sorted`: "nums[lo] = 6 > nums[mid] = 1. Which half is sorted?" |

## searching/rotated-search (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 24.1 | Here is a sorted list that someone rotated: 6, 7, 8, 1, 2, 3, 4, 5. |
| s02a | Which half is sorted | 1–2 | 26.0 | Middle of 0 to 7 is index 3, and it holds 1. |
| s02b | Which half is sorted | 3–5 | 23.3 | The right half. |
| s03a | Narrow in | 6–12 | 24.5 | Again: mid is index 5, and it holds 3. |
| s04a | Found it | 13–13 | 18.7 | Found 2 at index 4, after 3 rounds. |

## searching/rotated-min (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 26.8 | Here is a sorted list that was rotated: 4, 5, 6, 7, 0, 1, 2. |
| s02a | The yardstick | 1–1 | 25.2 | Middle of 0 to 6 is index 3, and it holds 7. |
| s02b | The yardstick | 2–5 | 23.0 | Right of mid. |
| s03a | Narrow in | 6–9 | 20.2 | Hi becomes mid, which is 5. |
| s04a | The minimum | 10–10 | 22.2 | Done. |

## searching (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 23.7 | Finding a friend's number takes a couple of seconds in your phone, and ages in a drawer of loose paper slips. |
| s01b | The question | — | 17.9 | The question didn't change. |
| s01c | The question | — | 18.7 | You meet each of these in everyday tools. |
| s02a | The picture | — | 28.4 | Think of finding a book in a house. |
| s02b | The picture | — | 24.1 | Now the picture: a sorted list that was rotated, 4, 5, 6, 7, 0, 1, 2. |
| s03a | Watch it run | 0–2 | 26.4 | Let's run it on a longer list, looking for 2: 6, 7, 8, 1, 2, 3, 4, 5. |
| s03b | Watch it run | 3–5 | 18.7 | The right half. |
| s03c | Watch it run | 6–13 | 27.6 | Again: mid is index 5, and it holds 3. |
| s04a | Recognise it | — | 25.7 | How do you choose? |
| s05a | Traps | — | 24.1 | Watch for these traps. |
| s06a | Cost | — | 28.4 | What does it cost? |
| s07a | Your turn | — | 24.5 | Let's recap. |

## Checker outputs

### searching/rotated-search (short)
```
searching/rotated-search (short): 5 beats, 1 predict pause(s), est. 116.7 s (1:57) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               61     24.1   
s02a      Which half is sorted       1–2               53     26.0   2 which-half-sorted
s02b      Which half is sorted       3–5               59     23.3   
s03a      Narrow in                  6–12              62     24.5   
s04a      Found it                   13–13             47     18.7   

chapters: The problem [0–0] · Which half is sorted [1–5] · Narrow in [6–12] · Found it [13–13]

PASS
```

### searching/rotated-min (short)
```
searching/rotated-min (short): 5 beats, 1 predict pause(s), est. 117.4 s (1:57) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               68     26.8   
s02a      The yardstick              1–1               51     25.2   1 min-side
s02b      The yardstick              2–5               58     23.0   
s03a      Narrow in                  6–9               51     20.2   
s04a      The minimum                10–10             56     22.2   

chapters: The problem [0–0] · The yardstick [1–5] · Narrow in [6–9] · The minimum [10–10]

PASS
```

### searching (lesson)
```
searching (lesson): 12 beats, 1 predict pause(s), est. 288.2 s (4:48) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 60     23.7   
s01b      The question               —                 45     17.9   
s01c      The question               —                 47     18.7   
s02a      The picture                —                 72     28.4   
s02b      The picture                —                 61     24.1   
s03a      Watch it run               0–2               54     26.4   2 which-half-sorted
s03b      Watch it run               3–5               47     18.7   
s03c      Watch it run               6–13              70     27.6   
s04a      Recognise it               —                 65     25.7   
s05a      Traps                      —                 61     24.1   
s06a      Cost                       —                 72     28.4   
s07a      Your turn                  —                 62     24.5   

chapters: The question [—] · The picture [—] · Watch it run [0–13] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
Verified (WebSearch only; WebFetch not used): Python dict is a hash table; Python `bisect` module; Java TreeMap uses a red-black tree (lesson beat s01c; URLs in `films/_lessons/searching/research.md`). Dropped: real-world uses of rotated arrays (unverified); LeetCode numbers not spoken.

## Issues
- Checker `r_<anchor>` comparison strips symbols, so anchors with `=`, `≤`, `−` (init, mid, which, go-left, go-right, done) cannot be cued with a spoken form. Only `check`, `inside`, `compare` are cued. Not edited.
- Checker counts number words like "one"/"two" as numbers anywhere in narration and on_screen (e.g. "one drawer", "Trap two"); worded around.
- With 2 predicts a short exceeds 120 s at this length, so each short has 1 predict; the other trace predicts (frames 3, 8 in search; 4, 7 in min) are not paused on in the film.
- Lesson film: the lesson shape scene array [4,5,6,7,0,1,2] differs from the main run's [6,7,8,1,2,3,4,5]; the narration says "a longer list" when switching.
