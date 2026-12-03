# Batch review: binary-search

Lengths from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s air per beat, +5 s per predict hold). All three PASS. "—" means a page beat with no tracer frames.

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| binary-search/classic (short) | Look at the middle, drop the half that can't hold the target. | The problem [0] · Look at the middle [1–2] · Drop half [3–6] · Found it [7–9] | 1:52 (111.6 s) | frame 2, `which-half`: "nums[mid] = 16 is smaller than 23. Where can 23 still be?" (Left half / Right half) |
| binary-search/first-true (short) | To find a boundary, keep mid when it might be the answer (hi = mid), skip it when it can't (lo = mid + 1). | The problem [0] · Is mid big enough [1–2] · Keep mid [3–6] · Skip mid [7–9] · The boundary [10] | 1:58 (117.8 s) | frame 2, `boundary`: "nums[mid] = 5 is at least 5. Could mid itself be the answer?" (keep / skip) |
| binary-search (lesson) | Each look at the middle of a sorted range throws half away, so the search costs O(log n). | The question [—] · The picture [— + lesson shape scene] · Watch it run [find 0–9] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:52 (291.8 s) | frame 2 of `find`, `which-half`: "nums[mid] = 16 is smaller than 23. Where can 23 still be?" (Left half / Right half) |

## binary-search/classic (short)
| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 19.5 | Here is a sorted list of 9 numbers: 2, 5, 8, 12, 16, 23, 38, 56, 72. |
| s02a | Look at the middle | 1–2 (predict at 2) | 28.0 | First, look at the middle. |
| s03a | Drop half | 3–4 | 19.1 | The right half. |
| s03b | Drop half | 5–6 | 17.1 | 38 is bigger than 23, so 23 can't be at 6 or anywhere to its right. |
| s04a | Found it | 7–9 | 28.0 | Mid lands on 5, the only cell left, and it holds 23. |

## binary-search/first-true (short)
| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 21.8 | Here is a sorted list with repeats: 1, 3, 5, 5, 5, 8, 12, 15, 20. |
| s02a | Is mid big enough | 1–2 (predict at 2) | 27.6 | Look at the middle: index 4, and it holds 5. |
| s03a | Keep mid | 3–6 | 28.8 | Keep it. |
| s04a | Skip mid | 7–9 | 17.5 | Now the middle of 0 to 1 is index 1, and it holds 3. |
| s05a | The boundary | 10–10 | 22.2 | Lo and hi meet at 2. |

## binary-search (lesson film)
| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 25.7 | I'm thinking of a number from 1 to 100. |
| s01b | The question | — | 19.5 | Each question halves what is left. |
| s01c | The question | — | 19.1 | This idea shows up in real tools. |
| s02a | The picture | — | 25.7 | To find monkey in a paper dictionary, you don't start at page one. |
| s02b | The picture | — (still: lesson shape scene) | 25.7 | Now lay that on an array. |
| s03a | Watch it run | find 0–2 (predict at 2) | 24.5 | Let's find 23. |
| s03b | Watch it run | find 3–6 | 24.9 | The right half. |
| s03c | Watch it run | find 7–9 | 21.8 | Mid lands on 5, and it holds 23. |
| s04a | Recognise it | — | 23.3 | When do you reach for binary search? |
| s05a | Traps | — | 18.3 | Two traps. |
| s05b | Traps | — | 23.3 | Next, off-by-one bugs. |
| s06a | Cost | — | 21.0 | What does it cost? |
| s07a | Your turn | — | 19.1 | Let's recap. |

## Checker output
```
binary-search/classic (short): 5 beats, 1 predict pause(s), est. 111.6 s (1:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               49     19.5   
s02a      Look at the middle         1–2               58     28.0   2 which-half
s03a      Drop half                  3–4               48     19.1   
s03b      Drop half                  5–6               43     17.1   
s04a      Found it                   7–9               71     28.0   

chapters: The problem [0–0] · Look at the middle [1–2] · Drop half [3–6] · Found it [7–9]

PASS
```
```
binary-search/first-true (short): 5 beats, 1 predict pause(s), est. 117.8 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               55     21.8   
s02a      Is mid big enough          1–2               57     27.6   2 boundary
s03a      Keep mid                   3–6               73     28.8   
s04a      Skip mid                   7–9               44     17.5   
s05a      The boundary               10–10             56     22.2   

chapters: The problem [0–0] · Is mid big enough [1–2] · Keep mid [3–6] · Skip mid [7–9] · The boundary [10–10]

PASS
```
```
binary-search (lesson): 13 beats, 1 predict pause(s), est. 291.8 s (4:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 65     25.7   
s01b      The question               —                 49     19.5   
s01c      The question               —                 48     19.1   
s02a      The picture                —                 65     25.7   
s02b      The picture                —                 65     25.7   
s03a      Watch it run               0–2               49     24.5   2 which-half
s03b      Watch it run               3–6               63     24.9   
s03c      Watch it run               7–9               55     21.8   
s04a      Recognise it               —                 59     23.3   
s05a      Traps                      —                 46     18.3   
s05b      Traps                      —                 59     23.3   
s06a      Cost                       —                 53     21.0   
s07a      Your turn                  —                 48     19.1   

chapters: The question [—] · The picture [—] · Watch it run [0–9] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
Verified: git bisect halves the candidate commits (git-scm docs, Debian man page); the midpoint overflow bug lived in widely used binary searches (Bloch, Google Research blog). Dropped: the year 2006 and the exact JDK method name (only secondary sources). Everything else is from the trace or the site. See each film's research.md. WebFetch not used; WebSearch summaries only.

## Issues
- The `first-true` trace has 6 predict points; the film uses only frame 2 (`boundary`), since a short allows at most 2 and the others repeat the same two questions.
- The `classic` trace has a second predict (frame 5) that is not paused on.
- The lesson film shows no frames of its `boundary` track (it gets one spoken sentence), so the checker's answer-frame rule is not triggered for it.
- Rule cues (`r_<anchor>`) are only used for `check` (classic) because other anchor texts contain symbols like `lo = mid + 1` that normalise to awkward spoken text; narration names those rules in plain words instead. Not a checker bug, a limitation of the verbatim rule cue.
