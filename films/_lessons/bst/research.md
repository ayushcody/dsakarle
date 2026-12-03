# Research: bst (lesson film)

Data: `data/lesson.json` and `data/{search,insert,delete}/trace.json`. Main track `search` (preset keys 8, 3, 10, 1, 6, 14, 4, 7, 13; key 6; result found).
Checked with `node films/_kit/check-storyboard.mjs films/_lessons/bst`. Numbers not in trace frames are declared in `numbers_ok` with a `from` path.

## Already made by the site
| Narration | Source |
|---|---|
| Phone book hook; sorted list slides, chain of cards flips through; two arrows aha | `hook.*` |
| Higher-or-lower, rules out a whole subtree | `mentalModel.metaphor`, `mentalModel.click` |
| Shape scene: root 8, left 3/1/6, right 10/14; in-order is sorted | `shape.scene`, `shape.callouts`, `mentalModel.glossary` (in-order) |
| Reach for it / not this (sorted array, hash map, heap) | `recognise.useWhen/notWhen` |
| Sorted input makes a chain, height n; self-balancing trees (AVL, red-black) fix it | `template.notes[1]` |
| Range check, example 5,4,6,3,7 | `template.notes[5]`, `examples[2]` |
| O(h), log n balanced, n chain, space O(1) | `template.time/space`, `template.notes[0]` |
| Delete has three cases, successor | `template.notes[3]` |

## Claims the site does not make (verified on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Ordered maps and sets in several languages are built on self-balancing search trees, often red-black trees." | s01c | Verified, hedged ("several", "often"). | Java TreeMap Javadoc mirror ("Red-Black tree based NavigableMap implementation"): https://www.enseignement.polytechnique.fr/informatique/Java/11/api/java.base/java/util/TreeMap.html · Virginia Tech CS3114 notes (C++ map/set usually red-black trees): https://courses.cs.vt.edu/~cs3114/Fall09/wmcquain/Notes/T10.Maps.pdf |
| 2 | "Java's TreeMap is documented as red-black tree based." | s01c | Verified (Javadoc wording). | same Javadoc mirror, and https://developer.classpath.org/doc/java/util/TreeMap.html |

## Dropped
- C++ `std::map` by name: the sources found describe it only as "usually" red-black, and the standard does not require it, so it is not named.
- Database indexes (B-trees are not plain BSTs): not claimed.

## Method note
WebFetch was not used; verification relied on WebSearch result summaries (the Javadoc text was seen via a mirror, not the Oracle host). Open the URLs once before Gate 1 sign-off.
