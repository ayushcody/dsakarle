# Research: trees (lesson film)

Data: `data/lesson.json` and `data/{dfs,level,depth}/trace.json`. Main track is `dfs` (`trees/dfs-order`, preset pre-order, values `[7, 2, 9, 5, 1, null, 4]`, result `[7, 2, 5, 1, 9, 4]`).
The main run is condensed: frames 0–3, 4–8, 9–14, then 24–25 (frames 15–23, the right subtree, are fast-forwarded in one sentence; the answer frame 25 is shown).
The other two tracks (level, depth) get one sentence each and show no frames.

## Already made by the site (no outside source needed)
| Narration | Source |
|---|---|
| Org-chart hook, each person knows only their reports, at most two; waiting line, first in first out; depth-first is recursion | `hook.question`, `hook.paragraphs`, `hook.aha` |
| Family tree / bracket, root, left and right child, every node is the root of its own smaller tree | `mentalModel.metaphor`, `mentalModel.click` |
| Shape scene: root 3, 9 and 20, 20 is the parent of 15 and 7, 9 is a leaf | `shape.scene`, `shape.callouts` |
| Pre-order writes at call start; in-order between the children; post-order after both | `template.pseudocode`, `template.notes[2]`, glossary |
| Recognise: handed a root, hierarchy, answer from left and right child; not BST / heap / graph with visited set | `recognise.useWhen`, `recognise.notWhen` |
| Traps: null check first; depth is 1 + the deeper side, not the sum (4 and 2 give 5, not 6) | `template.notes[3]`, `conceptQuiz[4]` |
| Cost: O(n) time; call stack O(h), about log n balanced, n for a chain; level-order queue O(width) | `template.time/space`, `template.notes[0..1]` |
| Self-test: chain of n nodes, how deep is the stack | `conceptQuiz[2]` |

## Claims the site does not make (verified on the web)
Only web search was available (WebFetch not used); the search summaries are the evidence, and the sources below were returned by the search.
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | The folders on a computer form a tree (a root folder with folders inside), though not a binary one | s01c | Verified, as a hierarchical file system with a root directory and subdirectories. Hedged "though not binary" (directories can hold many subdirectories). | Wikipedia, Hierarchical file system: https://en.wikipedia.org/wiki/Hierarchical_file_system · Wikipedia, Directory structure: https://en.wikipedia.org/wiki/Directory_structure · Cornell Virtual Workshop, Linux filesystem: https://cvw.cac.cornell.edu/linux/miscellaneous/filesystem |
| 2 | A web page is a tree: the browser keeps its HTML as a tree of nodes, the DOM | s01c | Verified: MDN says the DOM represents an HTML or XML document as a tree of nodes. | MDN, Anatomy of the DOM: https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Anatomy_of_the_DOM |

## Dropped
- "Walking a binary tree is practice for walking those" is a teaching framing, not a factual claim, so it was left as is; no statistic or history about trees was used.
- Expression trees, databases and compilers as uses of trees: not searched, so not said.
- Any history of the terms pre-, in-, post-order: not checked, not said.

## Method note
Numbers come from the trace frames in each beat, or are declared in `numbers_ok` with a path into `lesson.json` / a trace. The checker does not read node values from a `tree` still or a composite scene, so the shape-scene numbers (3, 9, 20, 15, 7) are declared against `lesson:shape.scene.nodes`.
