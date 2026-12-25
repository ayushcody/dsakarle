# Gate 1: linked-lists batch (lesson film + 5 shorts)

Lengths are estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s air per beat, +5 s per predict hold). All six films PASS the checker.
Frame ranges are tracer frames. The lesson film shows the `reverse` track (main_track, 15 frames, 0-14) and one sentence each on the other four tracks. "—" means a page beat with no tracer frames.

| Film | The idea (one line) | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| linked-lists/traverse (short) | Follow the next links from the head, visiting each node once, until curr is null. | The problem [0–0] · Visit and follow [1–1] · Walk the list [2–7] · Off the end [8–9] · The total [10–10] | 2:00 (119.8 s) | frame 7, `next-node`: "curr is on 2, the last node. Where does curr go next? (Off the end (null) / Back to the head)" |
| linked-lists/insert-after (short) | Walk to the spot, then two link writes (new node first, then curr) slip a node in; nothing else moves. | The problem [0–0] · Walk to the spot [1–1] · Make the node [2–2] · Two links [3–4] · The result [5–5] | 1:55 (114.7 s) | frame 2, `link-order`: "The new node is ready but not linked in. Which link do we set first? (node.next = curr.next / curr.next = node)" |
| linked-lists/delete (short) | Keep prev one step behind curr; skip the node with prev.next = curr.next (a dummy makes the head a non-special case). | The problem [0–0] · Prev trails curr [1–4] · Found it [5–5] · The bypass [6–7] | 1:33 (92.9 s) | frame 5, `where-prev-points`: "We're deleting 30. After the bypass, which node should prev.next point to? Click it. (click a node)" |
| linked-lists/reverse (short) | Save the way on, flip the arrow, slide forward: three pointers turn every link around in place. | The problem [0–0] · One node, three moves [1–3] · Your guess [4–4] · Turn the rest [5–13] · The new head [14–14] | 1:52 (112.4 s) | frame 4, `where-does-curr-next-point`: "curr is 2. After curr.next = prev, click the node 2 points at. (click a node)" |
| linked-lists/merge-sorted (short) | Compare the fronts, attach the smaller after tail, slide; hang the leftover list on in one move. | The problem [0–0] · Compare and attach [1–4] · Same three moves [5–15] · The leftover [16–18] | 1:59 (119.4 s) | frame 4, `which-next`: "a is on 3 and b is on 2. Which node goes next: from A or from B? (From list A / From list B)" |
| linked-lists (lesson) | A node knows only its value and who comes next, so changing a next link changes the order: rewire a few links instead of shifting a row. | The question [—] · The picture [—] · Watch it run [0–14] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:52 (292.1 s) | frame 4 of reverse, `where-does-curr-next-point`: "curr is 2. After curr.next = prev, click the node 2 points at. (click a node)" |

## linked-lists/traverse (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 21.4 | Here is a linked list of four nodes: 3, 5, 8 and 2. |
| s02a | Visit and follow | 1–1 | 20.6 | Next comes the loop. |
| s03a | Walk the list | 2–7 (predict at 7) | 30.7 | Now watch it go quickly. |
| s04a | Off the end | 8–9 | 22.6 | Off the end, to null. |
| s05a | The total | 10–10 | 24.5 | Done. |

## linked-lists/insert-after (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 19.1 | Here is a list: 10, 20, 30, 40. |
| s02a | Walk to the spot | 1–1 | 19.9 | So we walk. |
| s03a | Make the node | 2–2 (predict at 2) | 26.8 | Now make a new node holding 25. |
| s04a | Two links | 3–4 | 24.1 | The new node's link first. |
| s05a | The result | 5–5 | 24.9 | Done. |

## linked-lists/delete (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 25.3 | Here is a list: 10, 20, 30, 40, and we want to delete 30. |
| s02a | Prev trails curr | 1–4 | 19.1 | Now search. |
| s03a | Found it | 5–5 (predict at 5) | 24.1 | Curr is 30. |
| s04a | The bypass | 6–7 | 24.5 | It should point at 40. |

## linked-lists/reverse (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 19.9 | Here is a list: 1, 2, 3, 4. |
| s02a | One node, three moves | 1–3 | 19.5 | First, save the way on: nxt is curr dot next, which is 2. |
| s03a | Your guess | 4–4 (predict at 4) | 24.9 | Same again for the second node. |
| s04a | Turn the rest | 5–13 | 23.0 | Now faster. |
| s05a | The new head | 14–14 | 25.3 | Done. |

## linked-lists/merge-sorted (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 18.7 | Here are two sorted lists: 1, 3, 5, and 2, 4, 6. |
| s02a | Compare and attach | 1–4 (predict at 4) | 29.9 | Compare the fronts: a is 1, b is 2. |
| s03a | Same three moves | 5–9 | 19.9 | From B, because 2 is smaller than 3. |
| s03b | Same three moves | 10–15 | 20.6 | Next, 5 against 4. |
| s04a | The leftover | 16–18 | 30.3 | Now a is null, so list A is used up, and the loop stops. |

## linked-lists (lesson)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 20.2 | A treasure hunt gives you the first clue, and every clue tells you only where the next clue is hidden. |
| s01b | The question | — | 23.0 | Here's the idea. |
| s01c | The question | — | 21.4 | You will meet this in real systems. |
| s02a | The picture | — | 26.0 | Picture a train. |
| s02b | The picture | — | 23.3 | Now the picture, with real values: 12, 7, 31, 5. |
| s03a | Watch it run | 0–4 (predict at 4) | 28.7 | Let's reverse a list: 1, 2, 3, 4. |
| s03b | Watch it run | 5–13 | 20.2 | Faster now. |
| s03c | Watch it run | 14–14 | 16.0 | Done. |
| s03d | Watch it run | — | 19.1 | The other tracks each have their own short. |
| s04a | Recognise it | — | 25.7 | When do you reach for a linked list? |
| s05a | Traps | — | 22.6 | Watch for traps. |
| s06a | Cost | — | 22.6 | What does it cost? |
| s07a | Your turn | — | 23.3 | Let's recap. |

## Checker output (verbatim)

```
linked-lists/traverse (short): 5 beats, 1 predict pause(s), est. 119.8 s (2:00) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               54     21.4   
s02a      Visit and follow           1–1               52     20.6   
s03a      Walk the list              2–7               65     30.7   7 next-node
s04a      Off the end                8–9               57     22.6   
s05a      The total                  10–10             62     24.5   

chapters: The problem [0–0] · Visit and follow [1–1] · Walk the list [2–7] · Off the end [8–9] · The total [10–10]

PASS
```

```
linked-lists/insert-after (short): 5 beats, 1 predict pause(s), est. 114.7 s (1:55) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               48     19.1   
s02a      Walk to the spot           1–1               50     19.9   
s03a      Make the node              2–2               55     26.8   2 link-order
s04a      Two links                  3–4               61     24.1   
s05a      The result                 5–5               63     24.9   

chapters: The problem [0–0] · Walk to the spot [1–1] · Make the node [2–2] · Two links [3–4] · The result [5–5]

PASS
```

```
linked-lists/delete (short): 4 beats, 1 predict pause(s), est. 92.9 s (1:33) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               64     25.3   
s02a      Prev trails curr           1–4               48     19.1   
s03a      Found it                   5–5               48     24.1   5 where-prev-points
s04a      The bypass                 6–7               62     24.5   

chapters: The problem [0–0] · Prev trails curr [1–4] · Found it [5–5] · The bypass [6–7]

PASS
```

```
linked-lists/reverse (short): 5 beats, 1 predict pause(s), est. 112.4 s (1:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               50     19.9   
s02a      One node, three moves      1–3               49     19.5   
s03a      Your guess                 4–4               50     24.9   4 where-does-curr-next-point
s04a      Turn the rest              5–13              58     23.0   
s05a      The new head               14–14             64     25.3   

chapters: The problem [0–0] · One node, three moves [1–3] · Your guess [4–4] · Turn the rest [5–13] · The new head [14–14]

PASS
```

```
linked-lists/merge-sorted (short): 5 beats, 1 predict pause(s), est. 119.4 s (1:59) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               47     18.7   
s02a      Compare and attach         1–4               63     29.9   4 which-next
s03a      Same three moves           5–9               50     19.9   
s03b      Same three moves           10–15             52     20.6   
s04a      The leftover               16–18             77     30.3   

chapters: The problem [0–0] · Compare and attach [1–4] · Same three moves [5–15] · The leftover [16–18]

PASS
```

```
linked-lists (lesson): 13 beats, 1 predict pause(s), est. 292.1 s (4:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 51     20.2   
s01b      The question               —                 58     23.0   
s01c      The question               —                 54     21.4   
s02a      The picture                —                 66     26.0   
s02b      The picture                —                 59     23.3   
s03a      Watch it run               0–4               60     28.7   4 where-does-curr-next-point
s03b      Watch it run               5–13              51     20.2   
s03c      Watch it run               14–14             40     16.0   
s03d      Watch it run               —                 48     19.1   
s04a      Recognise it               —                 65     25.7   
s05a      Traps                      —                 57     22.6   
s06a      Cost                       —                 57     22.6   
s07a      Your turn                  —                 59     23.3   

chapters: The question [—] · The picture [—] · Watch it run [0–14] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
Verified (web search; WebFetch not used, so results are search summaries, open the links once before sign-off). Full table in `films/_lessons/linked-lists/research.md`.
- LRU cache = hash map + doubly linked list (lesson s01c): interviewing.io https://interviewing.io/questions/lru-cache ; AlgoMaster https://algomaster.io/learn/dsa/lru-cache ; educative https://www.educative.io/blog/implement-least-recently-used-cache
- Linux kernel ships its own linked-list code (`list_head`), and its docs caution lists often perform poorly (weak data locality) and an array is usually better when it suffices (lesson s01c): https://docs.kernel.org/core-api/list.html (kernel.org "Linked Lists in Linux")
- Everything else in the five shorts and the rest of the lesson film comes from the site (lesson.json, template notes, traces); no outside claims.
Dropped: "doubly linked list lets the LRU cache drop the oldest entry in constant time" (verified, cut for length); hash-table chaining and undo-history uses (not checked); any history of who invented linked lists (not checked).

## Issues and notes
- No film is over 120 s. traverse (119.8 s) and merge-sorted (119.4 s) sit right at the limit; any rewording that adds a few words pushes them over.
- Checker bug (not edited): `scenePool` in `films/_kit/check-storyboard.mjs` only harvests `scene.cells`, `window`, `pointers[].index`, `marks[].index` and `annotations`. The `linked-list` scene kind keeps its values in `scene.nodes` / `links`, so list values that never appear in a frame's `vars`/`say` (e.g. 5, 8, 2 in traverse frame 0; the shape-scene values 12, 7, 31, 5) are flagged. Worked around honestly with `numbers_ok` entries whose `from` is `trace:preset.value.*` or `lesson:shape.scene.nodes`.
- Checker note: a predict beat's answer frame is the next beat, and the "spoken step counter" (e.g. "steps 2 to 7") is flagged because frame indices are not in the number pool; I put step counters only in `on_screen` with no digits ("a running step counter").
- Storyboard doc mismatch: `references/film-formats.md` lists lesson-film predicts as exactly 1 on the main run, while the checker's FORMAT allows 1-2 overall; I use exactly 1 in the lesson film and 1 in each short. The `reverse` trace carries a `loop-again` predict tag that is not in the lesson's `stage.tracks[reverse].predict.tags`; not used.
- Lesson film `main_track` is `reverse` (the lesson's `template.tracer`), not the first listed track (`traverse`), because the lesson pseudocode and the Reverse example are the template run; traverse is covered in its own short.
- Rule cues `r_<anchor>` are used only where the spoken phrase can equal the anchor text (traverse `r_init`, `r_check`; insert-after `r_init`); other anchors contain `=` or `.` and cannot be spoken verbatim.

