# Research: heaps/pop (algorithm short)

All numbers come from `data/trace.json` (preset heap built from `[6, 2, 3, 4, 5, 9, 7]`, `pops = 2`, popped `[2, 3]`), checked by `node films/_kit/check-storyboard.mjs films/heaps/pop`.
Rule cues used: init, take, move (anchor texts, spoken as written). Not cued: children, compare, swap, settle (they are spoken in plain words, with the frames' own numbers).

## Already made by the site
- Move the last element to the root (keeps the tree complete), sink by swapping with the SMALLER child: `template.notes[1]`, glossary "sift down".
- Pop costs O(log n): `template.time`; it walks one path from the root down.

## Claims the site does not make
None.

## Method note
WebFetch was not used; verification used WebSearch result pages and summaries only. A reviewer with open network access should open the URLs once before Gate 1 is signed off.
