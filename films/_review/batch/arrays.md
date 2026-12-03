# Gate 1: arrays batch

Lengths are estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict hold). All five PASS.

| Film | The idea | Chapters | Est. length | Predict pauses |
|---|---|---|---|---|
| arrays/access | Same-size boxes in a row make index 3 an address calculation (start + index x size), not a count: O(1). | The problem [0–0] · Check, then jump [1–2] · The answer [3–3] | 1:35 (94.8 s) | frame 0, `jump-or-count`: "To reach index 3, does the computer count boxes from the start, or jump straight there?"; frame 1, `which-address`: "The array starts at 1000 and each box takes 4 bytes. Where does index 3 live?" |
| arrays/insert | An array has no gaps, so inserting means shifting every number after the index right, last first: O(n). | The problem [0–0] · Make a gap [1–3] · Write the value [4–4] · The cost [5–5] | 1:25 (85.2 s) | frame 0, `how-many-shift`: "Putting a number at index 2 means making a gap. How many numbers must move?" |
| arrays/delete | Deleting closes the hole by sliding every later number left, first first: O(n); the mirror image of insert. | The problem [0–0] · Close the gap [1–3] · Clear the end [4–4] · The cost [5–5] | 1:27 (87.1 s) | frame 0, `how-many-shift`: "Deleting index 1 leaves a hole. How many numbers must slide left to close it?" |
| arrays/linear-search | Searching by value has no shortcut: look, compare, move on, stop at the first match: O(n). | The problem [0–0] · Look, then compare [1–5] · The match [6–6] · The answer [7–8] | 1:33 (93.3 s) | frame 0, `where-stop`: "We scan from index 0 looking for 4. Click the slot where the search will stop."; frame 6, `found-yet`: "Index 3 holds 4 and we want 4. Stop or keep looking?" |
| arrays (lesson) | An array turns "find box 7,342" into arithmetic, and the price is that changing the middle shifts everything after it. | The question [—] · The picture [—] · Watch it run [0–3] · Insert, delete, search [0–8] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:50 (289.5 s) | frame 0, `jump-or-count`: "To reach index 3, does the computer count boxes from the start, or jump straight there?" |

## arrays/access

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 31.4 | Here are five boxes holding 7, 3, 9, 4 and 1. |
| s02a | Check, then jump | 1–1 | 27.2 | It jumps. |
| s03a | Check, then jump | 2–2 | 17.1 | It's 1012. |
| s04a | The answer | 3–3 | 19.1 | Now read the box at that address. |

## arrays/insert

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 24.5 | Here are five numbers: 7, 3, 9, 4, 1. |
| s02a | Make a gap | 1–3 | 20.6 | Three. |
| s03a | Write the value | 4–4 | 19.1 | The gap has reached index 2. |
| s04a | The cost | 5–5 | 21.0 | Done. |

## arrays/delete

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 26.4 | Here are five numbers: 7, 3, 9, 4, 1. |
| s02a | Close the gap | 1–3 | 18.7 | Three. |
| s03a | Clear the end | 4–4 | 21.0 | Now the last slot is spare. |
| s04a | The cost | 5–5 | 21.0 | Done. |

## arrays/linear-search

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 27.2 | Here are five numbers: 7, 3, 9, 4, 1. |
| s02a | Look, then compare | 1–5 | 19.1 | 7 is not 4, so move on. |
| s03a | The match | 6–6 | 21.0 | Next comes index 3. |
| s04a | The answer | 7–8 | 26.0 | Stop. |

## arrays (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 16.4 | Your phone holds 10,000 songs. |
| s01b | The question | — | 24.9 | Here is the clue. |
| s01c | The question | — | 17.1 | Arrays are everywhere. |
| s02a | The picture | — | 19.5 | Picture a corridor of lockers, all the same width, bolted side by side and numbered from 0 at the door. |
| s02b | The picture | — | 19.5 | Now lay that corridor over five numbers: 7, 3, 9, 4, 1. |
| s03a | Watch it run | 0–0 | 21.8 | Let's run it on those five boxes. |
| s03b | Watch it run | 1–3 | 21.8 | It jumps. |
| s04a | Insert, delete, search | insert 0–5 | 21.0 | To insert 8 at index 2, the numbers from there on move right, last first. |
| s04b | Insert, delete, search | delete 0–5 | 20.2 | Delete mirrors it. |
| s04c | Insert, delete, search | search 0–8 | 21.0 | Searching by value has no shortcut. |
| s05a | Recognise it | — | 21.8 | When do you reach for an array? |
| s06a | Traps | — | 21.8 | Watch for traps. |
| s07a | Cost | — | 20.6 | What does it cost? |
| s08a | Your turn | — | 22.2 | Let's recap. |

## Checker output

### arrays/access
```
arrays/access (short): 4 beats, 2 predict pause(s), est. 94.8 s (1:35) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               67     31.4   0 jump-or-count
s02a      Check, then jump           1–1               56     27.2   1 which-address
s03a      Check, then jump           2–2               43     17.1   
s04a      The answer                 3–3               48     19.1   

chapters: The problem [0–0] · Check, then jump [1–2] · The answer [3–3]

PASS
```
### arrays/insert
```
arrays/insert (short): 4 beats, 1 predict pause(s), est. 85.2 s (1:25) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               49     24.5   0 how-many-shift
s02a      Make a gap                 1–3               52     20.6   
s03a      Write the value            4–4               48     19.1   
s04a      The cost                   5–5               53     21.0   

chapters: The problem [0–0] · Make a gap [1–3] · Write the value [4–4] · The cost [5–5]

PASS
```
### arrays/delete
```
arrays/delete (short): 4 beats, 1 predict pause(s), est. 87.1 s (1:27) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               54     26.4   0 how-many-shift
s02a      Close the gap              1–3               47     18.7   
s03a      Clear the end              4–4               53     21.0   
s04a      The cost                   5–5               53     21.0   

chapters: The problem [0–0] · Close the gap [1–3] · Clear the end [4–4] · The cost [5–5]

PASS
```
### arrays/linear-search
```
arrays/linear-search (short): 4 beats, 2 predict pause(s), est. 93.3 s (1:33) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               56     27.2   0 where-stop
s02a      Look, then compare         1–5               48     19.1   
s03a      The match                  6–6               40     21.0   6 found-yet
s04a      The answer                 7–8               66     26.0   

chapters: The problem [0–0] · Look, then compare [1–5] · The match [6–6] · The answer [7–8]

PASS
```
### arrays (lesson)
```
arrays (lesson): 14 beats, 1 predict pause(s), est. 289.5 s (4:50) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 41     16.4   
s01b      The question               —                 63     24.9   
s01c      The question               —                 43     17.1   
s02a      The picture                —                 49     19.5   
s02b      The picture                —                 49     19.5   
s03a      Watch it run               0–0               42     21.8   0 jump-or-count
s03b      Watch it run               1–3               55     21.8   
s04a      Insert, delete, search     insert 0–5        53     21.0   
s04b      Insert, delete, search     delete 0–5        51     20.2   
s04c      Insert, delete, search     search 0–8        53     21.0   
s05a      Recognise it               —                 55     21.8   
s06a      Traps                      —                 55     21.8   
s07a      Cost                       —                 52     20.6   
s08a      Your turn                  —                 56     22.2   

chapters: The question [—] · The picture [—] · Watch it run [0–3] · Insert, delete, search [0–8] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
Verified (WebSearch only; WebFetch not attempted, so a reviewer should open the URLs once):
- Contiguous arrays are cache-friendly (lesson s01c, hedged "can often read neighbouring ones quickly"): GeeksforGeeks "Why Arrays have better cache locality than Linked list?" https://www.geeksforgeeks.org/?p=984138 ; U. Washington CSE 373 lecture 24 https://courses.cs.washington.edu/courses/cse373/14wi/lecture24.pdf ; DEV "Arrays memory demystified" https://dev.to/md_enayeturrahman_2560e3/arrays-memory-demystified-3d4o
- Python lists and C++ vectors are arrays underneath that copy into a bigger block when full (lesson s01c, hedged "usually"): Wikipedia "Dynamic array" https://en.wikipedia.org/wiki/Dynamic_array ; Runestone "Vectors" https://runestone.academy/ns/books/published/cpp4python/CollectionData/Vectors.html ; Hackernoon "CPython lists explained" https://hackernoon.com/cpython-lists-explained-like-youre-the-interpreter
Dropped: the "about ten times faster traversal" figure (anecdotal blog number); the "large elements make linked lists win" counterpoint (not needed). Everything else is already stated by the site (lesson.json, trace say text).

## Issues
- Checker bug: `scene.chapter: null` crashes it (`scene.chapter.split` at check-storyboard.mjs:218, the guard is `!== undefined`). Worked around by omitting the key. Not edited.
- Checker limitation: `r_<anchor>` compares rule text with symbols stripped, so rules containing symbols or expressions cannot be spoken naturally and match (`Jump: address = base + i x size`, `Check there is a free slot (size < capacity)`, `Move nums[j - 1] ...`, `Slide nums[j + 1] ...`, `Return the index, or -1 ...`). I left those r_ cues out rather than speak the symbols.
- Trace oddity (arrays/insert): frame 0 `say` and the gauge say "7 slots" (max 7) but the scene draws 6 cells with `capacity: 1`. The storyboard never says "7 slots"; Stage text and gauge disagree and may deserve a look.
- Frame 0 of arrays/access: `scenePool` ignores `scene.addresses`, so base 1000 / size 4 are only checkable via frame `say`; fine here.
- Lesson film shows the three non-main tracks in one beat each (about 20 s), longer than "one sentence each", because insert/delete/search carry the lesson's cost story. Lesson length 289.5 s is near the 300 s cap.
