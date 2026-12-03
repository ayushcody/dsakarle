# Gate 1: sorting-1 (lesson film sorting + bubble, selection, insertion shorts)

Lengths are estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s air per beat, +5 s per predict hold). All four films PASS. Main track of the lesson film is `insertion` (see research.md). Frames skipped for fast-forward are listed as warnings by the checker; the answer frame is always shown.

| Film | The idea (one line) | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| sorting (lesson) | Sorting gets cheaper when you split the job: halving and merging beats sliding every number into place (n log n, not n squared). | The question [—] · The picture [—] · Watch it run [0–32] · Watch it run [—] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:56 (295.6 s) | frame 2 of `insertion`, `shift-or-place`: "The key is 2 and the card on its left is 5. Does that card shift right, or does the key go in the gap?" (Shift it right / Place the key here) |
| sorting/bubble-sort | Compare neighbours, swap the ones out of order, and the biggest bubbles to the right; a pass with no swap means done. | The rules [0–1] · First pass [2–2] · First pass [3–9] · Next passes [15–15] · The early stop [19–21] | 1:58 (117.8 s) | frame 2, `swap-or-not`: "Neighbours 5 and 1. Does bubble sort swap them?" (Swap them / Leave them) |
| sorting/selection-sort | Each round, find the smallest of what is left and swap it into the next slot. | The rules [0–1] · The first scan [2–2] · The first scan [3–7] · Later rounds [14–14] · The sorted row [22–23] | 1:55 (115.1 s) | frame 2, `new-min`: "The smallest so far is 29. Is 10 a new minimum?" (New minimum / Keep the old one) |
| sorting/insertion-sort | Pick up a card, slide the bigger cards right, and drop it into the gap in a growing sorted hand. | The rules [0–1] · The first key [2–2] · The first key [3–4] · The long slide [14–22] · The sorted hand [32–32] | 1:46 (105.8 s) | frame 2, `shift-or-place`: "The key is 2 and the card on its left is 5. Does that card shift right, or does the key go in the gap?" (Shift it right / Place the key here) |

## sorting (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 23.3 | You sort ten playing cards by picking them up and sliding each into place in your hand. |
| s01b | The question | — | 24.9 | Here's the idea. |
| s01c | The question | — | 22.6 | Sorting shows up whenever order is the point: ranking scores, putting related items side by side, or sorting so binary search can do the rest. |
| s02a | The picture | — | 23.0 | Think of sorting a hand of cards. |
| s02b | The picture | — | 21.4 | Here's insertion sort in one picture. |
| s03a | Watch it run | 0–2 | 27.6 | Let's run it on six cards: 5, 2, 4, 6, 1, 3. |
| s03b | Watch it run | 3–4 | 19.9 | It shifts. |
| s03c | Watch it run | 31–32 | 18.3 | The last card, 3, slides past 6, 5 and 4, then meets a 2 that is not bigger, so 3 goes into the gap at index 2. |
| s04a | Watch it run | — | 21.0 | The lesson also runs bubble sort, selection sort, merge sort, quick sort and heap sort, each in its own short. |
| s05a | Recognise it | — | 24.1 | When do you reach for sorting? |
| s06a | Traps | — | 21.4 | Watch for these traps. |
| s07a | Cost | — | 26.0 | What does it cost? |
| s08a | Your turn | — | 22.2 | Let's recap. |

## sorting/bubble-sort

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The rules | 0–1 | 23.7 | Here are five numbers: 5, 1, 4, 2, 8. |
| s02a | First pass | 2–2 | 25.2 | Pass one starts at the left end. |
| s03a | First pass | 3–9 | 21.4 | Yes. |
| s04a | Next passes | 15–15 | 19.9 | Pass two does the same job on the first four numbers, and a swap happens along the way. |
| s05a | The early stop | 19–21 | 27.6 | Pass three compares 1 with 2, then 2 with 4, and neither pair swaps. |

## sorting/selection-sort

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The rules | 0–1 | 26.0 | Here are five numbers: 29, 10, 14, 37, 13. |
| s02a | The first scan | 2–2 | 22.9 | We are filling index 0. |
| s03a | The first scan | 3–7 | 19.9 | Yes. |
| s04a | Later rounds | 14–14 | 21.0 | Skip ahead to the end of the second round. |
| s05a | The sorted row | 22–23 | 25.3 | Later rounds work the same way. |

## sorting/insertion-sort

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The rules | 0–1 | 24.1 | A hand of six cards: 5, 2, 4, 6, 1, 3. |
| s02a | The first key | 2–2 | 21.4 | The key is 2, and the card on its left is 5. |
| s03a | The first key | 3–4 | 19.1 | It shifts. |
| s04a | The long slide | 14–22 | 17.9 | Fast-forward to the key 1. |
| s05a | The sorted hand | 32–32 | 23.3 | The last card, 3, finds its gap the same way, and now the whole hand is sorted: 1, 2, 3, 4, 5, 6. |

## Checker output

```
sorting (lesson): 13 beats, 1 predict pause(s), est. 295.6 s (4:56) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 59     23.3   
s01b      The question               —                 63     24.9   
s01c      The question               —                 57     22.6   
s02a      The picture                —                 58     23.0   
s02b      The picture                —                 54     21.4   
s03a      Watch it run               0–2               57     27.6   2 shift-or-place
s03b      Watch it run               3–4               50     19.9   
s03c      Watch it run               31–32             46     18.3   
s04a      Watch it run               —                 53     21.0   
s05a      Recognise it               —                 61     24.1   
s06a      Traps                      —                 54     21.4   
s07a      Cost                       —                 66     26.0   
s08a      Your turn                  —                 56     22.2   

chapters: The question [—] · The picture [—] · Watch it run [0–32] · Watch it run [—] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]
WARN  beat s03c: skips frames 5–30 of insertion

PASS
```

```
sorting/bubble-sort (short): 5 beats, 1 predict pause(s), est. 117.8 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The rules                  0–1               60     23.7   
s02a      First pass                 2–2               51     25.2   2 swap-or-not
s03a      First pass                 3–9               54     21.4   
s04a      Next passes                15–15             50     19.9   
s05a      The early stop             19–21             70     27.6   

chapters: The rules [0–1] · First pass [2–2] · First pass [3–9] · Next passes [15–15] · The early stop [19–21]
WARN  beat s04a: skips frames 10–14 of trace
WARN  beat s05a: skips frames 16–18 of trace

PASS
```

```
sorting/selection-sort (short): 5 beats, 1 predict pause(s), est. 115.1 s (1:55) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The rules                  0–1               66     26.0   
s02a      The first scan             2–2               45     22.9   2 new-min
s03a      The first scan             3–7               50     19.9   
s04a      Later rounds               14–14             53     21.0   
s05a      The sorted row             22–23             64     25.3   

chapters: The rules [0–1] · The first scan [2–2] · The first scan [3–7] · Later rounds [14–14] · The sorted row [22–23]
WARN  beat s04a: skips frames 8–13 of trace
WARN  beat s05a: skips frames 15–21 of trace

PASS
```

```
sorting/insertion-sort (short): 5 beats, 1 predict pause(s), est. 105.8 s (1:46) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The rules                  0–1               61     24.1   
s02a      The first key              2–2               41     21.4   2 shift-or-place
s03a      The first key              3–4               48     19.1   
s04a      The long slide             14–22             45     17.9   
s05a      The sorted hand            32–32             59     23.3   

chapters: The rules [0–1] · The first key [2–2] · The first key [3–4] · The long slide [14–22] · The sorted hand [32–32]
WARN  beat s04a: skips frames 5–13 of trace
WARN  beat s05a: skips frames 23–31 of trace

PASS
```

## Research

- Verified (WebSearch summaries only; WebFetch not used): bubble sort about n squared average, single pass on sorted input with the early-exit flag (KSU CC310, OpenDSA, Wikipedia, UMD CMSC 351, Baeldung); selection sort about n squared comparisons in every case and at most a swap per round (OpenDSA, Wikipedia). URLs in each film's research.md.
- Dropped: exact n(n-1)/2 count (not found stated); Timsort / quicksort-threshold uses of insertion sort (verified but cut for length); any popularity or history claims.
- Lesson film and insertion short use only site claims (lesson.json) and the trace.

## Issues

- Lesson main track: `insertion`, not the first listed track (bubble), because the hook, shape scene and metaphor are insertion sort.
- Compression leaves checker warnings (skipped frames) by design: bubble 10-14 and 16-18; selection 8-13 and 15-21; insertion 5-13 and 23-31; lesson insertion 5-30.
- Bubble short is 117.8 s, close to the 120 s ceiling; the TTS pace may push it over, trim s05a first if so.
- Trace quirk: selection-sort frame 23 (`done`) lists the five `found` marks twice (duplicate marks array entries); harmless for the film, may double-draw.
- Checker note: `numbers_ok` is only needed for non-frame numbers; number words such as "one" and "two" count as numbers, so narration avoids them unless they are in the frames. No checker bugs found.
- Rule cues use the literal anchor text, e.g. "Start a pass with swapped = false"; TTS should read the equals sign as "equals" (diff the transcript).
