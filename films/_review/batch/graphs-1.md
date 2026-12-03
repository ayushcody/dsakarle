# Gate 1: graphs-1 batch

Estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict). All three PASS. The `order` and `cycle` lesson tracks share the topo-sort tracer, so that short is filmed once.

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| graphs/build-adjacency (short) | One list of neighbours per node; an undirected edge is stored from both ends. | The problem [0-2] · Both ways [3-6] · The other edges [7-15] · Result and cost [16] | 1:48 (108.1 s) | frame 2, `both-ways`: "1 is now in node 0's list. The edge 0-1 is undirected. What else must be stored?" (Nothing more / Also add it to the other list) |
| graphs/topo-sort (short) | Take what waits on nobody, erase its arrows, repeat: a topological order, or a cycle. | The problem [0-1] · Take and drop [2-6] · Wait or join [7-18] · The order and cost [19-20] | 1:59 (118.6 s) | frame 9, `joins-queue`: "Next: remove the edge 1→4. Node 4 has indegree 2. Does it join the queue now?" (Yes / No, it still waits) |
| graphs (lesson) | Things plus links, stored as lists; free nodes first gives a valid order or exposes a cycle. | The question [-] · The picture [- / shape scene] · Watch it run [order 0-20] · Spot the cycle [cycle 11] · Recognise it [-] · Traps [-] · Cost [-] · Your turn [-] | 4:55 (295.2 s) | frame 9 of `order`, `joins-queue`: same question as the topo-sort short |

## graphs/build-adjacency

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0-2 (predict at 2) | 27.2 | Here is a graph: 5 nodes and 5 edges, drawn as dots and lines. |
| s02a | Both ways | 3-6 | 21.0 | No, it is not enough. |
| s03a | The other edges | 7-12 | 18.3 | The next two edges go the same way, so we fast-forward. |
| s03b | The other edges | 13-15 | 17.9 | Last edge: 3 to 4. |
| s04a | Result and cost | 16 | 23.7 | Done. 5 edges became 10 list entries. |

## graphs/topo-sort

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0-1 | 22.2 | Six courses, and arrows that mean take this one first. |
| s02a | Take and drop | 2-6 | 25.3 | Take a node off the front and add it to the order: that is 0. |
| s03a | Wait or join | 7-9 (predict at 9) | 21.0 | Take 1. |
| s03b | Wait or join | 10-18 | 23.3 | No. Node 4 goes from 2 to 1, so it still waits. |
| s04a | The order and cost | 19-20 | 26.8 | Take 5. All 6 nodes are in the order. |

## graphs (lesson film)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | - | 17.1 | Your college lists six courses, and some say take this one first. |
| s01b | The question | - | 25.3 | Draw each course as a dot and each take-this-first rule as an arrow. |
| s01c | The question | - | 19.1 | Graphs show up wherever things link to other things. |
| s02a | The picture | - | 21.8 | Think of cities joined by roads. |
| s02b | The picture | - (still: shape scene) | 23.7 | Now the real picture. Node 3 has degree 3. |
| s03a | Watch it run | order 0-6 | 27.2 | Let's order the six courses. |
| s03b | Watch it run | order 7-9 (predict at 9) | 21.0 | Take 1. |
| s03c | Watch it run | order 10-20 | 27.2 | No. Node 4 goes from 2 to 1, so it still waits. |
| s04a | Spot the cycle | cycle 11 | 20.2 | Now change the graph so that 3, 4 and 5 point round in a circle. |
| s05a | Recognise it | - | 22.2 | Reach for a graph when the problem is about things and the links between them. |
| s06a | Traps | - | 22.6 | Watch for these traps. |
| s07a | Cost | - | 21.8 | What does it cost? |
| s08a | Your turn | - | 26.0 | Let's recap. |


## Checker output (final)
```
graphs/build-adjacency (short): 5 beats, 1 predict pause(s), est. 108.1 s (1:48) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–2               56     27.2   2 both-ways
s02a      Both ways                  3–6               53     21.0   
s03a      The other edges            7–12              46     18.3   
s03b      The other edges            13–15             45     17.9   
s04a      Result and cost            16–16             60     23.7   

chapters: The problem [0–2] · Both ways [3–6] · The other edges [7–15] · Result and cost [16–16]

PASS
```
```
graphs/topo-sort (short): 5 beats, 1 predict pause(s), est. 118.6 s (1:59) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–1               56     22.2   
s02a      Take and drop              2–6               64     25.3   
s03a      Wait or join               7–9               40     21.0   9 joins-queue
s03b      Wait or join               10–18             59     23.3   
s04a      The order and cost         19–20             68     26.8   

chapters: The problem [0–1] · Take and drop [2–6] · Wait or join [7–18] · The order and cost [19–20]

PASS
```
```
graphs (lesson): 13 beats, 1 predict pause(s), est. 295.2 s (4:55) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 43     17.1   
s01b      The question               —                 64     25.3   
s01c      The question               —                 48     19.1   
s02a      The picture                —                 55     21.8   
s02b      The picture                —                 60     23.7   
s03a      Watch it run               0–6               69     27.2   
s03b      Watch it run               7–9               40     21.0   9 joins-queue
s03c      Watch it run               10–20             69     27.2   
s04a      Spot the cycle             cycle 11–11       51     20.2   
s05a      Recognise it               —                 56     22.2   
s06a      Traps                      —                 57     22.6   
s07a      Cost                       —                 55     21.8   
s08a      Your turn                  —                 66     26.0   

chapters: The question [—] · The picture [—] · Watch it run [0–20] · Spot the cycle [11–11] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
Verified (search summaries only, no WebFetch): build tools order tasks by dependency (topological sort), Kahn's algorithm is a standard method. Dropped: naming specific tools (make, Gradle, npm), parallel-scheduling claims. Details and URLs in `films/_lessons/graphs/research.md`. Shorts make no outside claims.

## Issues
- Lesson main track: `order` (not the first track `lists`); reason in research.md.
- Lesson track `cycle` declares predict tag `cycle-or-not` in `content/topics/graphs.json`, but the exported cycle trace has no such predict (only `joins-queue`, `next-ready`). The lesson film does not pause on it.
- Predicts tagged `next-ready` in the topo-sort trace have no `options` (prompt only); not used here.
- Checker: the number-word check rejects "one" (e.g. "one-way", "one list") even when `numbers_ok` points at lesson text containing it; worked around by rewording. A step counter with frame numbers ("step 7 to 12") is rejected in `on_screen`, so those are described without digits.
- Lesson film 295 s is close to the 300 s limit.
