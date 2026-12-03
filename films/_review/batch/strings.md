# Gate 1: strings batch (lesson film + 2 shorts)

Estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict). All three PASS.

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| strings/palindrome (short) | Two pointers hop over junk, compare ignoring case, step inward: one pass, no copies. | The problem [0] · Skip, compare, step [1-3] · Same again [4-7] · Meet in the middle [8] · The answer [9] | 1:53 (112.8 s) | frame 7, `skip-or-compare`: "Left is on 'e' and right is on the space. What happens next?" (Skip a character) |
| strings/char-frequency (short) | Count the letters of one word in a table, then spend them on the other. | The problem [0-1] · Count the letters of s [2-9] · Spend the letters of t [10-22] · The answer [23] | 1:58 (117.8 s) | frame 9, `anagram-yet`: "Now t offers 'n'. Is there still a count of 'n' to spend?" (Yes, spend one) |
| strings (lesson) | A string is an array of characters: walk it from both ends with two pointers, no copies; count letters to compare words. | The question [-] · The picture [- (lesson shape scene)] · Watch it run [palindrome 0-9; anagram 22-23] · Recognise it [-] · Traps [-] · Cost [-] · Your turn [-] | 4:58 (298.0 s) | frame 7 of `palindrome`, `skip-or-compare`: "Left is on 'e' and right is on the space. What happens next?" (Skip a character) |

## strings/palindrome

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 24.1 | Is "Race car!" the same backwards? |
| s02a | Skip, compare, step | 1–3 | 20.6 | Right is on the exclamation mark, not a letter or digit, so right moves in. |
| s03a | Same again | 4–7 (predict at 7) | 25.6 | The same again. |
| s04a | Meet in the middle | 8–8 | 20.2 | Skip it. |
| s05a | The answer | 9–9 | 22.2 | The pointers met without a mismatch, so "Race car!" reads the same both ways: true. |

## strings/char-frequency

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–1 | 26.8 | Are "anagram" and "nagaram" made of the same letters? |
| s02a | Count the letters of s | 2–9 (predict at 9) | 28.7 | Now count s. |
| s03a | Spend the letters of t | 10–16 | 20.2 | Yes, so spend it: n goes from 1 to 0. |
| s03b | Spend the letters of t | 17–22 | 19.5 | Fast-forward. |
| s04a | The answer | 23–23 | 22.6 | All 7 counts are back to 0, so "anagram" and "nagaram" are anagrams: true. |

## _lessons/strings

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 24.1 | A signup form must decide that "Racecar!" and "race car" are both the same word backwards. |
| s01b | The question | — | 22.6 | Here's the idea. |
| s01c | The question | — | 23.3 | This isn't only for text boxes. |
| s02a | The picture | — | 24.5 | Picture a row of letter tiles on a shelf, one per slot and numbered from 0, so you can reach any tile instantly, or walk in from both ends. |
| s02b | The picture | — | 19.1 | Here is the picture, nine cells. |
| s03a | Watch it run | 0–3 | 18.3 | Let's run "Race car!". |
| s03b | Watch it run | 4–7 (predict at 7) | 25.6 | The same again. |
| s03c | Watch it run | 8–9 | 17.1 | Skip it. |
| s03d | Watch it run | anagram 22–23 | 21.0 | The lesson's other track asks a different question: are two words made of the same letters? |
| s04a | Recognise it | — | 25.7 | When do you reach for string tricks? |
| s05a | Traps | — | 23.7 | Watch for copies. |
| s06a | Cost | — | 24.9 | What does it cost? |
| s07a | Your turn | — | 28.0 | Let's recap. |

## Checker outputs

```
strings/palindrome (short): 5 beats, 1 predict pause(s), est. 112.8 s (1:53) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               61     24.1   
s02a      Skip, compare, step        1–3               52     20.6   
s03a      Same again                 4–7               52     25.6   7 skip-or-compare
s04a      Meet in the middle         8–8               51     20.2   
s05a      The answer                 9–9               56     22.2   

chapters: The problem [0–0] · Skip, compare, step [1–3] · Same again [4–7] · Meet in the middle [8–8] · The answer [9–9]

PASS
```

```
strings/char-frequency (short): 5 beats, 1 predict pause(s), est. 117.8 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–1               68     26.8   
s02a      Count the letters of s     2–9               60     28.7   9 anagram-yet
s03a      Spend the letters of t     10–16             51     20.2   
s03b      Spend the letters of t     17–22             49     19.5   
s04a      The answer                 23–23             57     22.6   

chapters: The problem [0–1] · Count the letters of s [2–9] · Spend the letters of t [10–22] · The answer [23–23]

PASS
```

```
strings (lesson): 13 beats, 1 predict pause(s), est. 298.0 s (4:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 61     24.1   
s01b      The question               —                 57     22.6   
s01c      The question               —                 59     23.3   
s02a      The picture                —                 62     24.5   
s02b      The picture                —                 48     19.1   
s03a      Watch it run               0–3               46     18.3   
s03b      Watch it run               4–7               52     25.6   7 skip-or-compare
s03c      Watch it run               8–9               43     17.1   
s03d      Watch it run               anagram 22–23     53     21.0   
s04a      Recognise it               —                 65     25.7   
s05a      Traps                      —                 60     23.7   
s06a      Cost                       —                 63     24.9   
s07a      Your turn                  —                 71     28.0   

chapters: The question [—] · The picture [—] · Watch it run [0–23] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
Verified (sources in films/_lessons/strings/research.md): DNA restriction sites are often palindromic (reverse complement); letter-frequency analysis of substitution ciphers (9th century); Java `+=` in a loop is quadratic, StringBuilder fixes it.
Dropped: any origin/history of the palindrome check; claim that real signup forms do this (hook kept hypothetical); other DNA claims. Shorts make no outside claims. Only WebSearch summaries were available.

## Issues
- Checker: for `composite` scenes (anagram) the number pool has no cell indices, so "one" and "two" in narration needed `numbers_ok` sourced from trace paths (`trace:frames.2.vars.count`). Honest (the values are real), but a little contrived; worth pooling cell indices of composite parts.
- Checker: a short over 120 s is a hard error, so char-frequency (24 frames) was compressed to 117.8 s rather than 150 s.
- Lesson film at 298 s is near the 300 s ceiling.
- Anagram track in the lesson shows only frames 22-23 (checker warns it skips frames 0-21); the rest is told in words and left to its own short.
