# Research: stacks (lesson film)

Data: `data/lesson.json` and `data/{push-pop,parentheses,monotonic,largest-rectangle}/trace.json`.
Main track is `push-pop` (`stacks/push-pop`, ops: push 3, push 7, pop, peek, push 1, pop, pop, pop; result 7, 3, 1, 3, nothing).
The other three tracks get one sentence each (no frames shown). Checked with `node films/_kit/check-storyboard.mjs films/_lessons/stacks`.

## Already made by the site (no outside source needed)
| Narration | Source in the site |
|---|---|
| Undo hook; why searching a history is slow; "last in, first out" aha | `hook.question`, `hook.paragraphs`, `hook.aha` |
| Plates metaphor; "last thing in is always the first thing out" | `mentalModel.metaphor`, `mentalModel.click` |
| Shape: 4, 9, 2, top "the only door", bottom "waits longest", push 6 "lands on top" | `shape.scene`, `shape.callouts` |
| The run (push 3, push 7, pop, peek, push 1, pop, pop, underflow) | `push-pop` trace frames 0-12 |
| Other tracks: bracket matching, next warmer day (monotonic), largest rectangle (rising height) | `stage.tracks`, `examples`, `practice[7].insight` |
| Recognise: newest unfinished thing, nesting, nearest bigger/smaller; not: queue, heap | `recognise.useWhen`, `recognise.notWhen` |
| Traps: underflow (Python and Java throw, C++ undefined); counting brackets fails on ([)] | `mentalModel.glossary` (underflow), `template.notes[1]`, `conceptQuiz[1]` |
| Cost: push/pop/peek O(1); pass O(n); monotonic while loop still O(n); space O(n) | `mentalModel.definition`, `template.time/space`, `template.notes[0]`, `template.notes[4]` |
| Self-test: push 4, 9, 2, pop, push 7, pop | `conceptQuiz[0]` |

## Claims the site does not make (verified on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Editors commonly keep an undo stack and a redo stack, so you can step back and forward." | s01c | Verified, hedged with "commonly". Standard design: undo pops from the undo stack and pushes onto the redo stack; production libraries (Qt's QUndoStack, Loro) use the same idea. Some editors store snapshots or use other structures, hence not "always". | K-State CIS 300, "Implementing Undo and Redo for a TextBox": https://textbooks.cs.ksu.edu/cis300/stacks-queues/undo/ · Qt, QUndoStack: https://doc.qt.io/qt-5/qundostack.html · Loro undo docs: https://loro.dev/docs/advanced/undo |
| 2 | "Your program's call stack remembers where each function call should return to, so recursion is a stack at work." | s01c | Verified (the site's glossary already says the same). Return address pushed on call, popped on return; each recursive call gets its own frame. | Wikipedia, "Call stack": https://en.wikipedia.org/wiki/Call_stack · UVM CS 1210, "The call stack": https://www.uvm.edu/~cbcafier/cs1210/book/appendix_h_call_stack/appendix.html · Baeldung, call stack: https://www.baeldung.com/cs/call-stack |

## Dropped (not verified, so not in the narration)
- "The browser back button is a stack": not checked; real browsers keep a session-history list with a current position, so it was left out.
- Who invented the stack (Turing's 1946 "bury/unbury", Samelson and Bauer's 1950s patent): not checked in this session, so not said.
- Java's `ArrayDeque` vs `Stack` advice: the site says it (`template.notes[2]`) but it was cut from the narration for length.

## Method note
Only WebSearch was used (WebFetch is blocked for most hosts here), so verification rests on search-result summaries. Open the URLs once before Gate 1 sign-off.
