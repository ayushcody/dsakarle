# Stacks: verified facts

Every number and bracket string on screen comes from `code/examples.py` → `code/examples.json` → `scenes/data.js`
(run `python3 code/examples.py`; it asserts its results against the site's traces in `../data/*/trace.json`).

| Claim in the film | Source | Status |
|---|---|---|
| Hook: type, delete, paste; Ctrl+Z undoes the paste, then the delete; searching a history would get slower | `content/topics/stacks.json` `hook` | site |
| Many editors keep undo history as a stack (push each edit, pop to undo) | K-State CIS 300, "Implementing Undo and Redo for a TextBox" (fetched 2026-12-07): "use two stacks, one to keep the edit history, and one to keep the Undo history" | ✅ web |
| Plates metaphor; click "the last thing in is always the first thing out" | `mentalModel.metaphor`, `mentalModel.click` | site |
| A stack is an array where you only touch the top; size = number of full boxes, top = index size − 1 | arrays prereq (`curriculum.json`); the site's stack picture (slot 0 at the bottom, `stack-layout.ts`) | site |
| Shape: 4, 9, 2, capacity 6, push 6; callouts "top: the only door", "bottom: waits longest", "push lands on top" | `shape.scene`, `shape.callouts` | site |
| push, pop, peek, LIFO definitions | `mentalModel.glossary` | site |
| Run: push 3, push 7, pop → 7, peek → 3 (stays), push 1, pop → 1, pop → 3, pop on empty → underflow; reads 7, 3, 1, 3, nothing | `data/push-pop/trace.json` (`result` [7,3,1,3,null]); recomputed in `examples.py` | ✅ code |
| Predict pause: "Which comes off? 7 or 3" | push-pop trace frame 4 `predict` (what-pops) | site |
| `([)]` is invalid: `)` arrives while `[` is on top; the counts balance (2 openers, 2 closers) | `conceptQuiz[1]`; `check()` and `counts_balance()` in `examples.py` | ✅ code |
| `([])` is valid; `(()` is invalid (one opener left over) | `examples.py` | ✅ code |
| Slow way (rub out a side-by-side pair, rescan from the start) on `(((([[]]))))`: passes read 6+5+4+3+2+1 = 21; the stack reads 12 | `slow()`, `slow_log()` in `examples.py` | ✅ code |
| 1,000 brackets (500 nested pairs): slow way 125,250 reads; stack 1,000 | `examples.py` (`bigSlow`) | ✅ code |
| push, pop, peek O(1); the check is O(n); the slow way grows like n² | `mentalModel.definition`, `template.time`; growth of `slow()` (21 for n=12, 125,250 for n=1,000 ≈ n²/8) | site + code |
| Daily Temperatures `[73,74,75,71,69,72,76,73]` → `[1,1,4,2,1,1,0,0]`; before day 6 the stack holds days 2 (75) and 5 (72); 76 pops 72 (waited 1 day) then 75 (waited 4 days) | `data/monotonic/trace.json` frames 17–21; `daily()` in `examples.py` | ✅ code |
| Largest Rectangle `[2,1,5,6,2,3]` → 10 (bars 2–3, height 5) | `data/largest-rectangle/trace.json` frame 15; `largest()` in `examples.py` | ✅ code |
| Underflow: Python and Java throw an error, C++ is undefined | `template.notes[1]`. Checked: Python `[].pop()` → `IndexError: pop from empty list` (run locally); Java `ArrayDeque.pop()` throws `NoSuchElementException` if empty (Oracle Java 8 API docs); C++ `std::stack::pop()` calls `c.pop_back()`, which is undefined on an empty container (cppreference `stack/pop`, `vector/pop_back`) | ✅ web |
| Leftover openers mean invalid; valid = the stack is empty at the end | `examples[0].approach[3]`, `template.pseudocode` "return stack is empty" | site |
| Spot it: Valid Parentheses, Min Stack, Daily Temperatures; not: first come first served (queue), always the smallest (heap) | `examples[].title`, `recognise.notWhen` | site |
| Self-test `{[()]}()` → true | `data/parentheses/trace.json` preset and `result`; `check()` | ✅ code |

Dropped: the browser back button as a stack (not checked), the call stack (true, but cut for length).
