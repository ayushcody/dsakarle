# Gate 1: heaps (lesson film + 3 shorts)

Lengths from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict). All four PASS.
Trace frames: push 0–24 (answer 24), pop 0–18 (answer 18), kth-largest 0–15 (answer 15). Skipped frames in the lesson film are a deliberate fast-forward.

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| heaps (lesson) | Keep the data only partly sorted so the best item is always on top; an arrival or departure fixes one short path, about log n spots. | Hook [—] · Mental model and picture [—] · Watch it run [0–24] · Recognise it [—] · Traps [—] · Cost [—] · Recap [—] | 4:45 (284.8 s) | frame 4 of `push`, `swap-or-stop`: "3 sits under its parent 5. In a min-heap, what happens next?" (Swap them and keep climbing / Stop: it stays here) |
| heaps/push | A new value goes in the last slot and climbs while its parent is bigger. | The problem [0–0] · First climb [1–6] · Settle or climb [7–14] · Climb to the root [15–18] · The last push [19–24] | 1:58 (117.8 s) | frame 14, `swap-or-stop`: "2 sits under its parent 5. In a min-heap, what happens next?" (Swap them and keep climbing / Stop: it stays here) |
| heaps/pop | Take the root, move the last value up, and sink it by swapping with the smaller child. | The problem [0–1] · Sink the last value [2–7] · The second pop [8–12] · Sink to a leaf [13–18] | 1:46 (106.5 s) | frame 7, `swap-or-stop`: "7 is above its smaller child 9. What happens next?" (Swap and sink further / Stop: it stays here) |
| heaps/kth-largest | A min-heap of size k keeps only the k biggest; its root is the k-th largest. | The problem [0–0] · Fill to k [1–5] · Evict the smallest [6–10] · The last numbers [11–14] · The answer [15–15] | 1:57 (117.0 s) | frame 5, `push-then-pop`: "The heap now holds 5 numbers and k = 4. What happens before the next number?" (Nothing: keep them all / Pop the smallest) |

## heaps (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | Hook | — | 19.5 | An emergency room has 40 people waiting, and new patients keep arriving. |
| s01b | Hook | — | 21.0 | The nurse doesn't need a fully ordered list, just the most urgent patient right now. |
| s01c | Hook | — | 20.2 | Heaps show up wherever the next thing to handle depends on priority. |
| s02a | Mental model and picture | — | 25.3 | Picture a company where every boss is better than their reports, and better means a smaller number. |
| s02b | Mental model and picture | — (still: lesson shape scene) | 21.0 | Now draw that company as a tree, and the same heap as an array: 2, 4, 3, 9, 5, 8, 6. |
| s03a | Watch it run | 0–4 (predict at 4) | 24.5 | Let's run push on six numbers: 5, 3, 8, 6, 2, 4. |
| s03b | Watch it run | 5–6 | 16.4 | It swaps. |
| s03c | Watch it run | 13–18 | 19.5 | Then push 2, and it's different. |
| s03d | Watch it run | 24–24 | 23.3 | Skip to the end. |
| s04a | Recognise it | — | 23.3 | When do you reach for a heap. |
| s05a | Traps | — | 22.2 | A couple of traps. |
| s06a | Cost | — | 26.8 | What does it cost. |
| s07a | Recap | — | 21.8 | Let's recap. |

## heaps/push

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 24.5 | Push six numbers into a min-heap: 5, 3, 8, 6, 2, 4. |
| s02a | First climb | 1–6 | 19.5 | Push 5. |
| s03a | Settle or climb | 7–14 (predict at 14) | 24.9 | Push 8 into slot 2. |
| s04a | Climb to the root | 15–18 | 21.8 | It swaps: 2 moves up to index 1, and 5 drops to index 4. |
| s05a | The last push | 19–24 | 27.2 | The last value, 4, goes into slot 5. |

## heaps/pop

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–1 | 22.2 | This min-heap holds seven numbers, and we'll pop two of them. |
| s02a | Sink the last value | 2–7 (predict at 7) | 31.8 | The last number is 7, and it jumps to the root. |
| s03a | The second pop | 8–12 | 24.1 | It stays. |
| s04a | Sink to a leaf | 13–18 | 28.4 | 4 is smaller, so swap: 4 rises to the top, and 9 sinks to index 1. |

## heaps/kth-largest

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 20.6 | Find the 4th largest of nine numbers: 3, 2, 3, 1, 2, 4, 5, 5, 6. |
| s02a | Fill to k | 1–5 (predict at 5) | 24.9 | Push 3, then 2, then 3, then 1. |
| s03a | Evict the smallest | 6–10 | 23.3 | Pop the smallest, which is 1. |
| s04a | The last numbers | 11–14 | 23.0 | Push another 5, and pop the smallest, which is 3. |
| s05a | The answer | 15–15 | 25.3 | The stream is over. |

## Checker output

```
heaps (lesson): 13 beats, 1 predict pause(s), est. 284.8 s (4:45) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      Hook                       —                 49     19.5   
s01b      Hook                       —                 53     21.0   
s01c      Hook                       —                 51     20.2   
s02a      Mental model and picture   —                 64     25.3   
s02b      Mental model and picture   —                 53     21.0   
s03a      Watch it run               0–4               49     24.5   4 swap-or-stop
s03b      Watch it run               5–6               41     16.4   
s03c      Watch it run               13–18             49     19.5   
s03d      Watch it run               24–24             59     23.3   
s04a      Recognise it               —                 59     23.3   
s05a      Traps                      —                 56     22.2   
s06a      Cost                       —                 68     26.8   
s07a      Recap                      —                 55     21.8   

chapters: Hook [—] · Mental model and picture [—] · Watch it run [0–24] · Recognise it [—] · Traps [—] · Cost [—] · Recap [—]
WARN  beat s03c: skips frames 7–12 of push
WARN  beat s03d: skips frames 19–23 of push
WARN  beat s05a: numbers_ok 2 is never said or shown
WARN  beat s05a: numbers_ok 3 is never said or shown
WARN  beat s05a: numbers_ok 4 is never said or shown
WARN  beat s05a: numbers_ok 5 is never said or shown
WARN  beat s05a: numbers_ok 6 is never said or shown

PASS
heaps/push (short): 5 beats, 1 predict pause(s), est. 117.8 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               62     24.5   
s02a      First climb                1–6               49     19.5   
s03a      Settle or climb            7–14              50     24.9   14 swap-or-stop
s04a      Climb to the root          15–18             55     21.8   
s05a      The last push              19–24             69     27.2   

chapters: The problem [0–0] · First climb [1–6] · Settle or climb [7–14] · Climb to the root [15–18] · The last push [19–24]

PASS
heaps/pop (short): 4 beats, 1 predict pause(s), est. 106.5 s (1:46) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–1               56     22.2   
s02a      Sink the last value        2–7               68     31.8   7 swap-or-stop
s03a      The second pop             8–12              61     24.1   
s04a      Sink to a leaf             13–18             72     28.4   

chapters: The problem [0–1] · Sink the last value [2–7] · The second pop [8–12] · Sink to a leaf [13–18]

PASS
heaps/kth-largest (short): 5 beats, 1 predict pause(s), est. 117.0 s (1:57) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               52     20.6   
s02a      Fill to k                  1–5               50     24.9   5 push-then-pop
s03a      Evict the smallest         6–10              59     23.3   
s04a      The last numbers           11–14             58     23.0   
s05a      The answer                 15–15             64     25.3   

chapters: The problem [0–0] · Fill to k [1–5] · Evict the smallest [6–10] · The last numbers [11–14] · The answer [15–15]

PASS
```

## Research
Verified on the web (WebSearch only; WebFetch not used): a heap is the standard way to build a priority queue; Dijkstra's algorithm often uses a priority queue/heap; heapsort uses a heap. Sources are in `films/_lessons/heaps/research.md`.
Dropped: "OS schedulers use heaps" (sources only say priority queues, and some kernels use other structures); who invented the heap (snippet only, not checked at the primary source).
The three shorts make no claim beyond the site's own words.

## Issues and notes
- Lesson film main run is condensed with a fast-forward: frames 7–12 and 19–23 of `push` are skipped (checker WARN, allowed). The answer frame 24 is shown. The double-climb of 2 (frames 13–18) is kept in full.
- Checker limitation: the rule cue `r_compare` ("Is it smaller than its parent, at (i − 1) / 2?") and `r_children` cannot be said naturally, because the checker matches the symbols; those rules are paraphrased without a rule cue. Not edited.
- Checker limitation: `scenePool` only reads top-level `cells`, so numbers in composite scenes (heap tree/array parts, lesson `shape.scene`) are not in the pool and must come from `say` text or `numbers_ok`. All numbers still verified against trace or lesson paths.
- The checker counts number words such as "one" (including "a heap of one", "one per level") as numbers; the narration avoids "one" as a pronoun for that reason.
- push and pop shorts both show a min-heap; the pop short names the "which-child" predict tag but pauses on the `swap-or-stop` tag instead (frame 7).
