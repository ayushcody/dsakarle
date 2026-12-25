# Binary Search Trees film: verified facts

Every number on screen comes from `data/<track>/trace.json`, `content/topics/bst.json` or `code/examples.py`
(asserts; run it to regenerate `code/examples.json` and `scenes/data.js`). No claim goes beyond the site's lesson.

| # | Claim (beat) | Where it comes from | Status |
|---|---|---|---|
| 1 | Sorted list Anil..Hari; Divya goes in at position 4 and 4 names slide (s01a) | examples.py hook (insort, count of names after the spot) | asserted |
| 2 | On the chain, finding Hari (last of 9 cards, Divya included) flips 9 cards (s01c) | examples.py hook.flips_to_hari | asserted |
| 3 | Halving 16, 8, 4, 2, 1 (s02b) | examples.py tools.halving | asserted |
| 4 | Garden of 15 doors (1..15, balanced), key 11: path 8, 12, 10, 11; doors still possible 15, 7, 3, 1; 7 doors closed at the first answer, 3 at the second; 4 doors walked (s03c) | examples.py idea (built by real BST insert, searched) | asserted |
| 5 | Shape 8, 3, 10, 1, 6, 14; in-order 1 3 6 8 10 14 (s04b) | lesson shape.scene; examples.py in-order walk | site + asserted |
| 6 | Search 6 in 8 3 10 1 6 14 4 7 13: path 8, 3, 6; possible nodes 9, 5, 3, found; 3 compares; predict frame "Go left" (s05) | data/search/trace.json, re-run in examples.py | asserted |
| 7 | 1,023 doors, 10 levels; search 701: path 512 768 640 704 672 688 696 700 702 701; possible 1023 511 255 127 63 31 15 7 3 1; 10 doors (s06) | examples.py signature (perfect BST over 1..1023) | asserted |
| 8 | Insert into 1,023-node tree walks about 10 doors and adds 1 new door (s06e) | examples.py signature (insert 1,024 walks 10) | asserted |
| 9 | Race at n = 1,023: sorted list find 10 / add-at-front 1,023 slides; chain add 1 / find 1,023; tree find 10 / add 10 (s07a) | examples.py race | asserted |
| 10 | Cost O(h); balanced about log n; extra space O(1) (s07b) | lesson template.time / space / notes[0] | site |
| 11 | Insert 7: 7<8, 7>3, 7>6, 6 has no right child, 7 becomes right child of 6 (s08a) | data/insert/trace.json, re-run | asserted |
| 12 | Delete 3 in 8 3 10 1 6 4 7 14 13: two children (1, 6), successor 4 (right once, then left), result in-order 1 4 6 7 8 10 13 14 (s08b) | data/delete/trace.json, re-run | asserted |
| 13 | Trap 1: tree 5,4,6,_,_,3,7 passes parent checks but 3 lies in 5's right subtree; range (5, 6) fails (s09a) | lesson examples[2], template.notes[5]; examples.py validate | site + asserted |
| 14 | Trap 2: inserting 1..5 in order gives a chain 5 levels deep, finding 5 checks 5 nodes (balanced: 3 levels) (s09b) | examples.py skew | asserted |
| 15 | "Self-balancing trees, such as AVL and red-black trees, prevent this" (s09b) | lesson template.notes[1] | site |
| 16 | Trap 3: cutting out a two-child node loses one subtree; successor fixes it (s09c) | lesson template.notes[3]; examples.py cut | site + asserted |
| 17 | Reach for it: Search in a BST, Delete Node in a BST, Validate BST, next bigger value; not this: sorted array, hash map, heap (s10) | lesson recognise.useWhen / notWhen | site |
| 18 | Self-test: find 13 in the Stage tree takes 4 compares, 8 → 10 → 14 → 13 (s11d) | examples.py selftest (real search on the preset) | asserted |

## Corrections and choices made against the source material
- s01c first said finding Hari "flips eight cards"; with Divya added the chain holds nine names, so the film says nine (asserted).
- The series plan's trap list was adapted to the lesson's own notes (parent-only validation, sorted-input skew, two-child delete).
- The older flat storyboard (`../storyboard.json`) claimed ordered maps are "often red-black trees" (web-sourced in `../research.md`);
  this film no longer says it, so no extra web claim remains. AVL/red-black is the site's own note.
- s06: the first build stopped the walk one door early (label 702, "doors checked: 9"); fixed so the label, the card, the gauge and the narration all land on 701 after 10 doors (code: signature.path, checked 10).
