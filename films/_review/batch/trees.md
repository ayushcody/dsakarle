# Batch review: trees

Lengths from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict). All four films PASS.

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| dfs-order | Write a node the moment its call starts, go down the left, climb back, then go right (pre-order). | The problem [0–0] · Down the left [1–8] · Back up, go right [9–14] · The right side [15–23] · The output [24–25] | 1:55 (114.8 s) | frame 8, `next-visit`: "Pre-order. Output so far: [7, 2, 5]. Click the node that is written next." (node 1) |
| level-order | A queue, with the level size frozen each lap, serves a whole level before the next. | The problem [0–0] · First level [1–6] · Second level [7–12] · Third level [13–18] · Result and cost [19–20] | 1:50 (109.7 s) | frame 6, `next-in-queue`: "The queue is [9, 20], front first. Click the node that comes off next." (node 9) |
| max-depth | Ask each side, then return 1 plus the deeper side. | The problem [0–0] · The left leaf [1–4] · The right side [5–13] · Combine up [14–15] | 1:49 (108.5 s) | frame 14, `depth-here`: "The left side returned 1 and the right side returned 2. What does depth(3) return?" (3) |
| trees (lesson) | Every node is the root of its own smaller tree: ask the same question of the left and right child (recursion), or use a queue for levels. | The question [—] · The picture [—] · Watch it run [0–25] · Other walks [—] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:52 (291.9 s) | frame 3 of `dfs`, `next-visit`: "Pre-order. Output so far: [7, 2]. Click the node that is written next." (node 5) |


## dfs-order

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 20.2 | Here is a binary tree with six nodes, and the root is 7. |
| s02a | Down the left | 1–5 | 16.0 | Visit: write the node to the output. |
| s02b | Down the left | 6–8 (predict at 8) | 23.3 | Node 5 has no children. |
| s03a | Back up, go right | 9–14 | 19.5 | The answer is 1. |
| s04a | The right side | 15–23 | 16.4 | Same story on the right, so we fast-forward. |
| s05a | The output | 24–25 | 19.5 | At last 7, the root, finishes, and the stack is empty. |

### Checker output

```
trees/dfs-order (short): 6 beats, 1 predict pause(s), est. 114.8 s (1:55) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               51     20.2   
s02a      Down the left              1–5               40     16.0   
s02b      Down the left              6–8               46     23.3   8 next-visit
s03a      Back up, go right          9–14              49     19.5   
s04a      The right side             15–23             41     16.4   
s05a      The output                 24–25             49     19.5   

chapters: The problem [0–0] · Down the left [1–8] · Back up, go right [9–14] · The right side [15–23] · The output [24–25]

PASS
```

## level-order

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 20.6 | Now print a tree level by level: the root, then its children, then theirs. |
| s02a | First level | 1–6 (predict at 6) | 31.8 | Level 1 starts. |
| s03a | Second level | 7–12 | 16.8 | 9 has waited longest, so it leaves first. |
| s04a | Third level | 13–18 | 17.1 | Level 3 starts, and the size is 2 again. |
| s05a | Result and cost | 19–20 | 23.3 | The queue is empty, so the loop stops: every level is done. |

### Checker output

```
trees/level-order (short): 5 beats, 1 predict pause(s), est. 109.7 s (1:50) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               52     20.6   
s02a      First level                1–6               68     31.8   6 next-in-queue
s03a      Second level               7–12              42     16.8   
s04a      Third level                13–18             43     17.1   
s05a      Result and cost            19–20             59     23.3   

chapters: The problem [0–0] · First level [1–6] · Second level [7–12] · Third level [13–18] · Result and cost [19–20]

PASS
```

## max-depth

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 18.7 | How deep is this tree? |
| s02a | The left leaf | 1–4 | 20.2 | Ask the left side of 3: depth of 9 is called. |
| s03a | The right side | 5–13 | 19.9 | Now the right side of 3: depth of 20. |
| s04a | Combine up | 14–14 (predict at 14) | 24.9 | Back at 20: its left side gave 1 and its right side gave 1, so 20 returns 1 plus max of 1 and 1, which is 2. |
| s04b | Combine up | 15–15 | 24.9 | Take the deeper side, 2, and add 1 for 3 itself: that is 3. |

### Checker output

```
trees/max-depth (short): 5 beats, 1 predict pause(s), est. 108.5 s (1:49) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               47     18.7   
s02a      The left leaf              1–4               51     20.2   
s03a      The right side             5–13              50     19.9   
s04a      Combine up                 14–14             50     24.9   14 depth-here
s04b      Combine up                 15–15             63     24.9   

chapters: The problem [0–0] · The left leaf [1–4] · The right side [5–13] · Combine up [14–15]

PASS
```

## trees (lesson film)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 20.6 | A company's org chart has the CEO on top, managers under her, and teams under them. |
| s01b | The question | — | 23.0 | You could follow one manager down to the newest hire, then come back for the next branch. |
| s01c | The question | — | 19.9 | Trees are everywhere. |
| s02a | The picture | — | 21.4 | Picture a family tree drawn upside down, or a tournament bracket. |
| s02b | The picture | — | 17.1 | Here is a small tree. |
| s03a | Watch it run | 0–3 (predict at 3) | 26.8 | Let's run depth-first on a tree with root 7. |
| s03b | Watch it run | 4–8 | 18.3 | The answer is 5. |
| s03c | Watch it run | 9–14 | 16.8 | Go right from 2 to 1, and write 1. |
| s03d | Watch it run | 24–25 | 16.8 | The right side goes the same way, so we fast-forward: 9, then 4. |
| s04a | Other walks | — | 19.9 | Move the write line, and the order changes. |
| s05a | Recognise it | — | 25.3 | Reach for a tree when you are handed the root of a binary tree, or the data is a hierarchy, or a node's answer comes from its left and right child. |
| s06a | Traps | — | 23.0 | Two traps. |
| s07a | Cost | — | 22.2 | Every walk enters each node once, so time is big O of n. |
| s08a | Your turn | — | 21.0 | Here is the recap. |

### Checker output

```
trees (lesson): 14 beats, 1 predict pause(s), est. 291.9 s (4:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 52     20.6   
s01b      The question               —                 58     23.0   
s01c      The question               —                 50     19.9   
s02a      The picture                —                 54     21.4   
s02b      The picture                —                 43     17.1   
s03a      Watch it run               0–3               55     26.8   3 next-visit
s03b      Watch it run               4–8               46     18.3   
s03c      Watch it run               9–14              42     16.8   
s03d      Watch it run               24–25             42     16.8   
s04a      Other walks                —                 50     19.9   
s05a      Recognise it               —                 64     25.3   
s06a      Traps                      —                 58     23.0   
s07a      Cost                       —                 56     22.2   
s08a      Your turn                  —                 53     21.0   

chapters: The question [—] · The picture [—] · Watch it run [0–25] · Other walks [—] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]
WARN  beat s03d: skips frames 15–23 of dfs

PASS
```

## Research
Verified (web search only; WebFetch not used, search summaries are the evidence). Sources are in `films/_lessons/trees/research.md`:
- Folders form a hierarchical tree with a root directory (Wikipedia, Cornell Virtual Workshop); hedged "though not binary".
- A web page's HTML is held as a tree of nodes, the DOM (MDN, Anatomy of the DOM).

Dropped: any history of tree terms, expression trees, compilers and databases as uses (not searched). The three shorts make no outside claims.

## Issues and notes
- **Over 120 s:** none. Shorts are 1:55, 1:50, 1:49; the lesson film is 4:52 (under 5:00, so the margin is thin; trim s05a or s06a if the real voice runs slower than 155 wpm).
- **Checker limitation (tree stills):** `scenePool` reads only `cells`, `window`, `pointers`, `marks` and `annotations`, so node values of a `tree` still (`lesson:shape.scene`) or a `composite` frame scene are not harvested. Numbers 3, 9, 20, 15, 7 in the picture beat are declared with `numbers_ok` against `lesson:shape.scene.nodes`; in frames they pass through `say` and `vars`. Not edited.
- **Rule cues:** `ruleNorm` strips `=`, `+` and parentheses, so the anchors "Freeze this level: size = len(queue)" and "Return 1 + the deeper side" cannot be said naturally and still match. They are not used as `r_` cues. Other anchors are (`r_init`, `r_visit`, `r_base`, `r_pop`, `r_visit`, `r_push`, `r_group`).
- **Condensed main run:** lesson film `dfs` skips frames 15–23 (the right subtree, fast-forwarded in a sentence); the checker warns, the answer frame 25 is shown. Frame 14 of `depth` was chosen for the short's predict (the 1 + max(1, 2) step); frame 14's own `say` already states depth(20), the pause asks about the root.
- **Schema/doc:** no mismatches found beyond the above. No learner character used.
