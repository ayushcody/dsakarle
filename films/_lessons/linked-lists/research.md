# Research: linked-lists (lesson film)

Data: `data/lesson.json` and `data/{traverse,insert,delete,reverse,merge}/trace.json`.
Main track is `reverse` (the lesson's `template.tracer`; preset `values = [1, 2, 3, 4]`, result `[4, 3, 2, 1]`). The other four tracks get one sentence in s03d, with no frames.
Every number is checked by `node films/_kit/check-storyboard.mjs films/_lessons/linked-lists`; numbers outside the shown frames are declared per beat in `numbers_ok` with a `from` path.

## Already made by the site (no outside source needed)
| Narration | Source in the site |
|---|---|
| Treasure hunt hook; new clue between clue 2 and clue 3; only two notes change | `hook.question`, `hook.paragraphs` |
| Order lives in the arrows; finding the spot is a walk, the change is two writes | `hook.aha` |
| Train metaphor; carriage 5 means walking 1 to 4; unhook one coupling, hook in two; the click sentence | `mentalModel.metaphor`, `mentalModel.click` |
| Picture: nodes 12, 7, 31, 5, head, next link, null | `shape.scene`, `shape.callouts` |
| Reverse run: save, flip, slide; every frame's wording | `reverse` trace (`say`, `anchors`) |
| Other tracks: traverse, insert, delete (dummy), merge two sorted lists | `stage.tracks`, `examples[1]` |
| Recognise: head not array; insert/delete in the middle holding the spot; not for k-th or lookup by value; loops/middle go to fast and slow pointers | `recognise.useWhen`, `recognise.notWhen` |
| Traps: save nxt first; new node's link first; check null | `template.notes[2]`, `conceptQuiz[0]`, `conceptQuiz[3]`, `template.notes[4]` |
| Cost: O(n) walk, O(1) at the spot, three pointers, O(1) space | `template.notes[0]`, `template.notes[1]`, `examples[0]`, `template.time/space` |
| Self-test: why node.next first on insert | `conceptQuiz[0]` |

## Claims the site does not make (verified on the web)
| # | Claim in the narration | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "A common way to build an LRU cache pairs a hash map with a doubly linked list." | s01c | Verified; hedged with "a common way". The hash map finds the node, the doubly linked list tracks recency and allows O(1) removal. | interviewing.io, "How to Solve LRU Cache": https://interviewing.io/questions/lru-cache · AlgoMaster, "LRU Cache": https://algomaster.io/learn/dsa/lru-cache · Educative, "Implement LRU Cache": https://www.educative.io/blog/implement-least-recently-used-cache |
| 2 | "The Linux kernel ships its own linked-list code too." | s01c | Verified: the kernel's `<linux/list.h>` provides a circular doubly linked list built on `struct list_head`. | kernel.org, "Linked Lists in Linux": https://docs.kernel.org/core-api/list.html |
| 3 | "Its documentation cautions that lists often perform poorly, and that an array is usually better when it will do." | s01c | Verified (search summary of the same kernel page: lists are often a poor choice when performance matters, because of weak data locality, and a plain array is usually better when it suffices). Hedged with "often" and "usually". | https://docs.kernel.org/core-api/list.html |

## Dropped (not verified, so not in the narration)
- Linked lists as the chains in hash-table collision handling, and undo histories built from lists: not checked.
- Any history of who invented the linked list: not checked.
- "Constant-time move or drop of the least recently used entry" (verified in the LRU sources, cut for length, not for truth).

## Method note
WebFetch was not used; verification used WebSearch result summaries only. Open the URLs above once before Gate 1 is signed off.
