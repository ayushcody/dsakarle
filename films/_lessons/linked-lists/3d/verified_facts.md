# Linked Lists film: verified facts

Every number on screen comes from `code/examples.py` → `code/examples.json` → `scenes/data.js` (run `python3 code/examples.py`;
it rebuilds every example with real nodes and asserts the results against the site's traces in `../data/<track>/trace.json`).

| Claim in the film | Source | Status |
|---|---|---|
| Treasure hunt hook: each clue says only where the next is; a new clue between clue 2 and 3; in a row of boxes every later clue shifts; here only two notes change | `content/topics/linked-lists.json` hook.question, hook.paragraphs, hook.aha | ✅ site |
| Train metaphor: cargo = value, one coupling to the next, the last hooks to nothing; you hold only the front; reaching carriage 4 means walking 1–3 | mentalModel.metaphor | ✅ site |
| Click: "A node knows only its value and who comes next, so changing a next link is changing the order" (shown shortened: "A node knows its value and who's next / change a link = change the order") | mentalModel.click | ✅ site |
| Picture: nodes 12 7 31 5, head, "value", "next link", "end: null"; head is the only node you hold, lose it and you lose the list; null means nothing here | shape.scene, shape.callouts, glossary (head, next, null) | ✅ site |
| Traverse 3 5 8 2: totals 0 → 3 → 8 → 16 → 18, 4 nodes visited, then curr = null stops the walk | `data/traverse/trace.json` (result 18); recomputed in examples.py | ✅ |
| Walking a list is O(n) | template.notes[0] | ✅ site |
| Insert 25 after position 1 in 10 20 30 40: 1 hop, new node floats ("not linked in yet"), node.next = curr.next first, then curr.next = node → 10 20 25 30 40; 2 link writes, no node moves | `data/insert/trace.json` (frames, annotation, result, link-order predict); examples.py `insert` | ✅ |
| Predict question and options ("Which link do we set first?", node.next = curr.next / curr.next = node) | insert trace predict, frame 2 (tag link-order) | ✅ |
| Same insert in an array (lockers): 30 and 40 each shift one locker → 2 moves; 10,000 lockers, insert at index 2 → 9,998 moves | examples.py (`len - index`, checked with `list.insert`); Wikipedia "Linked list": inserting in a dynamic array "will require moving half of the elements on average" | ✅ |
| Arrays: lockers bolted side by side, numbered from 0 at the door; the 10,000-item corridor | `content/topics/arrays.json` mentalModel and hook (10,000 songs) | ✅ site |
| Array insert O(n); list insert at a held node O(1); reaching the k-th node takes k hops (999 for position 999), an array jumps in 1 | template.notes[1], conceptQuiz[2], recognise.notWhen[0]; Wikipedia "Linked list" (access is linear; insertion at a known point is constant time) | ✅ |
| Delete 30 from 10 20 30 40 → 10 20 40 by pointing the node before it past it | `data/delete/trace.json`; overview "bypassing" | ✅ |
| Reverse 1 2 3 4 → 4 3 2 1 by turning every arrow around | `data/reverse/trace.json`; overview | ✅ |
| Merge 1 3 5 and 2 4 6 → 1 2 3 4 5 6 | `data/merge/trace.json` | ✅ |
| Trap 1: setting curr.next = node first makes 25 point at itself and loses 30 and 40 (reachable: 10 20 25) | examples.py `trap` (asserted); conceptQuiz[0]; template.notes[2] | ✅ |
| Trap 2: reading next of null crashes; check curr is not null | template.notes[4]; traverse anchor "Stop when curr is null" | ✅ |
| Trap 3: no index jump; walk k steps from the head | conceptQuiz[2]; recognise.notWhen[0] | ✅ |
| Spot it: handed a head; rewiring the order; Reverse Linked List, Merge Two Sorted Lists, Remove Nth Node From End; k-th fast → array; lookup by value → hash map; loops → fast and slow pointers | recognise.useWhen, recognise.notWhen, examples[].title | ✅ site |
| Self-test: after the insert, head.next.next holds 25 | examples.py `self_test` (asserted) | ✅ |

Dropped: no outside "real-world uses" claims; nothing about who invented linked lists.
