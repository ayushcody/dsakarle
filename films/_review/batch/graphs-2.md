# Review batch graphs-2: Dijkstra, Union-Find, Kruskal (shorts)

Lengths from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict). All three PASS.

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| graphs/dijkstra | Settle the cheapest unsettled node, then try its roads: every settled distance is final. | The problem [0] · Settle the source [1–6] · Detours win [7–21] · The answer [22–26] | 1:58 (117.8 s) | frame 6, `next-settled`: "Nodes 1 (4), 2 (1) are reached but not settled. Which one is settled next?" (cell pick: node 2) |
| graphs/union-find | Follow parent pointers to a root; same root means connected, else hang the smaller group under the bigger; compress paths. | Every node alone [0] · First merges [1–9] · Find and compress [10–16] · One group [17–20] | 1:53 (113.1 s) | frame 9, `find-root`: "Next pair: 3-4. Follow the parent pointers up from 3. Which root do you reach?" (answer 0) |
| graphs/kruskal | Take edges cheapest first; skip any that join two nodes already in the same set (a cycle). | The problem [0] · Cheapest first [1–13] · Skip the cycles [14–21] · The cheapest network [22] | 1:59 (119.0 s) | frame 13, `take-or-skip`: "Edge 0-1 (weight 4) is next. Take this edge, or would it make a cycle?" (Skip it (cycle) / Take it) |

## graphs/dijkstra

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 27.2 | What's the cheapest way from node 0 to every other town, when roads have different lengths? |
| s02a | Settle the source | 1–6 (predict at 6) | 24.9 | Node 0 costs 0, so it goes first: settle it. |
| s03a | Detours win | 7–12 | 19.5 | Node 2: it costs 1, the smallest. |
| s03b | Detours win | 13–21 | 23.0 | Node 1 is next at 3, so settle node 1. |
| s04a | The answer | 22–26 | 23.3 | Node 4 is next at 9. |


## graphs/union-find

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | Every node alone | 0–0 | 27.2 | Six people, and pairs of friends arrive one at a time. |
| s02a | First merges | 1–9 (predict at 9) | 36.1 | First pair, 0 and 1. |
| s03a | Find and compress | 10–16 | 24.5 | The root is 0. |
| s04a | One group | 17–20 | 25.3 | Last pair, 5 and 4. |


## graphs/kruskal

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 27.6 | Six towns, 8 possible roads, each with a cost. |
| s02a | Cheapest first | 1–6 | 17.5 | Cheapest first: edge 1 to 2, weight 1. |
| s02b | Cheapest first | 7–13 (predict at 13) | 28.7 | Then edge 3 to 4, weight 2. |
| s03a | Skip the cycles | 14–21 | 24.9 | Skip it. |
| s04a | The cheapest network | 22–22 | 20.2 | Done. |


## Checker outputs

```
graphs/dijkstra (short): 5 beats, 1 predict pause(s), est. 117.8 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               69     27.2   
s02a      Settle the source          1–6               50     24.9   6 next-settled
s03a      Detours win                7–12              49     19.5   
s03b      Detours win                13–21             58     23.0   
s04a      The answer                 22–26             59     23.3   

chapters: The problem [0–0] · Settle the source [1–6] · Detours win [7–21] · The answer [22–26]

PASS
```

```
graphs/union-find (short): 4 beats, 1 predict pause(s), est. 113.1 s (1:53) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      Every node alone           0–0               69     27.2   
s02a      First merges               1–9               79     36.1   9 find-root
s03a      Find and compress          10–16             62     24.5   
s04a      One group                  17–20             64     25.3   

chapters: Every node alone [0–0] · First merges [1–9] · Find and compress [10–16] · One group [17–20]

PASS
```

```
graphs/kruskal (short): 5 beats, 1 predict pause(s), est. 119.0 s (1:59) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               70     27.6   
s02a      Cheapest first             1–6               44     17.5   
s02b      Cheapest first             7–13              60     28.7   13 take-or-skip
s03a      Skip the cycles            14–21             63     24.9   
s04a      The cheapest network       22–22             51     20.2   

chapters: The problem [0–0] · Cheapest first [1–13] · Skip the cycles [14–21] · The cheapest network [22–22]

PASS
```

## Research
Verified (WebSearch summaries only; WebFetch not used, so page bodies were not opened; URLs are in each research.md):
- Dijkstra with a binary heap is about O(E log V) (NetworkX, MIT 6.006, Cornell).
- Union by size + path compression: amortized O(alpha(n)) per op, almost constant (Princeton, CMU, Waterloo).
- Kruskal: O(E log E), sorting dominates (Wikipedia, CMU, Waterloo).
Dropped: Fibonacci-heap bound, real-world uses, Prim comparison.

## Issues / notes
- Dijkstra is 118 s and Kruskal 119 s, tight under 120; nothing is over 120 s. Dijkstra needed the 27-frame run compressed (frames 13-21 in one beat, no "step N to M" counter spoken).
- Checker: `numbers_ok` is needed for any number word in narration/on_screen that is not in a frame (e.g. "six"); hyphenated digits like "0-1" in `on_screen` are parsed as negative numbers (-1), so I wrote "0 to 1" there. Not edited, worked around.
- Checker: the `r_<anchor>` check compares normalised text and strips symbols, so anchors with a symbol or parentheses must be spoken as the checker sees them: Dijkstra `init` cue stops before the infinity sign; Kruskal `done` ("Stop at n - 1 edges...") is spoken literally and should be confirmed in the TTS transcript diff.
- Kruskal `find` anchor is "find the set (root) of both ends"; narration says "find the set, root, of both ends", which may sound odd; reword in a later pass if the voice reads it badly.
- No lesson film data (`films/_lessons/graphs/data/lesson.json`) was read by the checker; no mismatch reported.
