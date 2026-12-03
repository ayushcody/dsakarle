# Gate 1: batch bfs-dfs

Lengths are estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict hold). All four films PASS. Frame ranges are tracer frames (bfs-grid 0-36, dfs-graph 0-25, islands 0-28). "—" means a page beat with no tracer frames.

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses |
|---|---|---|---|---|
| bfs-dfs/bfs-grid (short) | Stamp each cell once, in rings: the first time BFS reaches E is the fewest steps. | The problem [0–0] · First ring [1–3] · Rings grow [4–27] · Reaching E [28–36] | 1:58 (117.5 s) | frame 3, `next-from-queue`: "The queue holds 2 cells. Click the cell that comes out of the queue next." (answer 0,1) |
| bfs-dfs/dfs-graph (short) | Dive into the next new neighbour; when a node has nothing new, back up. | The problem [0–0] · Dive [1–11] · Back up [12–20] · All reached [21–25] | 1:50 (110.5 s) | frame 11, `backtrack-or-go`: "DFS is at node 2. Does it go deeper into a new node, or backtrack?" (Go deeper / Backtrack) |
| bfs-dfs/islands (short) | Scan for unlabelled land, count it, and flood the whole island so it is never counted twice. | The problem [0–0] · Fill an island [1–8] · Count the rest [9–27] · The count [28–28] | 1:59 (118.7 s) | frame 4, `next-fill`: "The stack holds 2 cells. Which one does the fill pop next?" ((0,1) / (1,0)) |
| bfs-dfs (lesson) | Both searches pull the next cell off a to-do pile; a queue spreads in rings and finds fewest steps, a stack dives and backs up. | The question [—] · The picture [—] · Watch it run [0–36] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:50 (289.7 s) | frame 3 of `bfs-grid`, `next-from-queue`: "The queue holds 2 cells. Click the cell that comes out of the queue next." |

## bfs-dfs/bfs-grid (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 21.4 | Fewest steps from S to E, round a wall? |
| s02a | First ring | 1–3 (predict at 3) | 22.5 | Pop S. |
| s03a | Rings grow | 4–11 | 17.5 | First in, first out: (0,1) leaves first. |
| s03b | Rings grow | 12–27 | 22.2 | Now it speeds up. |
| s04a | Reaching E | 28–35 | 16.8 | Pop (1,3). |
| s04b | Reaching E | 36–36 | 17.1 | Pop E at (2,3). |

## bfs-dfs/dfs-graph (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 17.5 | Visit all 6 nodes, diving as deep as you can. |
| s02a | Dive | 1–6 | 21.0 | Mark the node visited and note its discovery order: 0 is number 1. |
| s02b | Dive | 7–11 (predict at 11) | 26.0 | At 3, neighbour 1 is skipped. |
| s03a | Back up | 12–20 | 19.1 | No new neighbours left: return to the caller. |
| s04a | All reached | 21–25 | 26.8 | Node 3 is finished, so back up to 1, then to 0. |

## bfs-dfs/islands (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 16.8 | Count the islands: land cells that touch up, down, left or right. |
| s02a | Fill an island | 1–4 (predict at 4) | 24.5 | The scan stops at (0,0): land with no label. |
| s02b | Fill an island | 5–8 | 16.4 | A stack hands back the newest cell, so (1,0) pops first. |
| s03a | Count the rest | 9–14 | 17.5 | The scan carries on. |
| s03b | Count the rest | 15–27 | 22.6 | Steps 15 to 27 run fast. |
| s04a | The count | 28–28 | 21.0 | The scan is finished: 4 islands. |

## bfs-dfs (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 23.0 | A rumour starts with one student. |
| s01b | The question | — | 26.8 | Now explore a cave instead. |
| s01c | The question | — | 23.0 | You've met this in real life. |
| s02a | The picture | — | 26.8 | BFS is a ripple in a pond. |
| s02b | The picture | — | 17.9 | Here's the picture on a grid. |
| s03a | Watch it run | 0–3 (predict at 3) | 24.5 | Let's run BFS on a small grid with a wall. |
| s03b | Watch it run | 4–11 | 21.4 | First in, first out, so (0,1) leaves first. |
| s03c | Watch it run | 28–36 | 26.4 | Skip ahead to the end. |
| s04a | Recognise it | — | 24.5 | When do you reach for BFS or DFS? |
| s05a | Traps | — | 23.7 | Watch for traps. |
| s06a | Cost | — | 30.3 | What does it cost? |
| s07a | Your turn | — | 21.4 | Let's recap. |

## Checker output

```
bfs-dfs/bfs-grid (short): 6 beats, 1 predict pause(s), est. 117.5 s (1:58) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               54     21.4   
s02a      First ring                 1–3               44     22.5   3 next-from-queue
s03a      Rings grow                 4–11              44     17.5   
s03b      Rings grow                 12–27             56     22.2   
s04a      Reaching E                 28–35             42     16.8   
s04b      Reaching E                 36–36             43     17.1   

chapters: The problem [0–0] · First ring [1–3] · Rings grow [4–27] · Reaching E [28–36]

PASS
```

```
bfs-dfs/dfs-graph (short): 5 beats, 1 predict pause(s), est. 110.5 s (1:50) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               44     17.5   
s02a      Dive                       1–6               53     21.0   
s02b      Dive                       7–11              53     26.0   11 backtrack-or-go
s03a      Back up                    12–20             48     19.1   
s04a      All reached                21–25             68     26.8   

chapters: The problem [0–0] · Dive [1–11] · Back up [12–20] · All reached [21–25]

PASS
```

```
bfs-dfs/islands (short): 6 beats, 1 predict pause(s), est. 118.7 s (1:59) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               42     16.8   
s02a      Fill an island             1–4               49     24.5   4 next-fill
s02b      Fill an island             5–8               41     16.4   
s03a      Count the rest             9–14              44     17.5   
s03b      Count the rest             15–27             57     22.6   
s04a      The count                  28–28             53     21.0   

chapters: The problem [0–0] · Fill an island [1–8] · Count the rest [9–27] · The count [28–28]

PASS
```

```
bfs-dfs (lesson): 12 beats, 1 predict pause(s), est. 289.7 s (4:50) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 58     23.0   
s01b      The question               —                 68     26.8   
s01c      The question               —                 58     23.0   
s02a      The picture                —                 68     26.8   
s02b      The picture                —                 45     17.9   
s03a      Watch it run               0–3               49     24.5   3 next-from-queue
s03b      Watch it run               4–11              54     21.4   
s03c      Watch it run               28–36             67     26.4   
s04a      Recognise it               —                 62     24.5   
s05a      Traps                      —                 60     23.7   
s06a      Cost                       —                 77     30.3   
s07a      Your turn                  —                 54     21.4   

chapters: The question [—] · The picture [—] · Watch it run [0–36] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]
WARN  beat s03c: skips frames 12–27 of bfs-grid

PASS
```

## Research
- Shorts: no outside claims. See each `research.md`.
- Lesson (verified, web search summaries only; WebFetch not used): flood fill / paint bucket (Wikipedia, Baeldung); degrees of separation = BFS shortest path (Princeton, Cornell); many garbage collectors mark reachable objects by graph traversal (Arizona CSc 553, Rose-Hulman). URLs in `films/_lessons/bfs-dfs/research.md`.
- Dropped: web crawlers use BFS (not confirmed); social-network statistics; recursion-depth limits.

## Issues
- Lesson main run skips bfs-grid frames 12-27 (checker warning). The narration says 'Skip ahead to the end' and shows a 'step 11 → 28' counter.
- Checker quirks (not edited): number words such as "one"/"two" count as numbers and are checked in on_screen too; a hyphen before a digit ("distance-1") parses as -1; `ruleNorm` strips '+', so the rule 'distance + 1' must be spoken/cued as written, which TTS should read 'plus'; composite scenes (grid, queue) contribute no cells/rows to the number pool, so grid sizes need `numbers_ok`.
- Rule text 'Return the distance when E is popped, or -1' needs `numbers_ok` for -1 from `trace:anchors.done`.
