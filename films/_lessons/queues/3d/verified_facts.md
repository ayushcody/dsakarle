# Queues film: verified facts

Every number on screen comes from `code/examples.py` → `code/examples.json` → `scenes/data.js`
(`python3 code/examples.py`; it replays the Stage preset with the lesson's own rules and asserts each frame against
`../data/circular/trace.json`, and checks the window-max output against `../data/window-max/trace.json`).

| Claim in the film | Source | Status |
|---|---|---|
| Printer hook: 20 jobs in boxes 0-19; sliding after the first job = 19 moves | lesson `hook` (content/topics/queues.json); `examples.json.printer.firstSlide` | ✅ |
| Serving all 20 by sliding = 19 + 18 + … + 0 = 190 moves; markers = 20 | `examples.json.printer` (slide_cost asserts 190) | ✅ |
| 1,000 jobs: 499,500 slides (n(n−1)/2) vs 1,000 marker steps | `examples.json.printer.slideBig` (asserted) | ✅ |
| Circular queue rules: front = 0, back = 5, size = 0; enqueue back = (back+1)%6; dequeue front = (front+1)%6; refuse when full / empty | lesson `template.pseudocode`; trace anchors | ✅ |
| Stage run: enqueue 4 → slot 0; dequeue serves 4, front 1; dequeue refused (empty); 7 2 9 5 8 → slots 1-5; 3 → slot 0 (wrap); 6 refused (full) | `data/circular/trace.json` frames 0-10, replayed in code | ✅ |
| Predict pause: "enqueue 3, back at slot 5, which slot?" → 0 | trace `predicts` (frame 8, tag where-back-goes) | ✅ |
| Shape (beat 4): 8 3 _ 2 7 5, front slot 3, back slot 1, "wrapped past the end" | lesson `shape` | ✅ |
| Full and empty look the same (front 1, back 0 in frames 3 and 10); keep a size counter | trace frames 3/10 (asserted in code); lesson `template.notes[1]`; Wikipedia "Circular buffer" (keep a count, or leave one slot empty) | ✅ |
| Python `list.pop(0)` costs O(n) (memory movement); `collections.deque` pops from either end in about O(1) | Python docs, collections.deque | ✅ |
| Circular buffer: elements don't need shuffling when one is consumed | Wikipedia "Circular buffer" | ✅ |
| Window maximum: nums 1 3 −1 −3 5 3 6 7, k = 3 → 3 3 5 5 6 7; deque keeps the biggest at its front | `data/window-max/trace.json`; recomputed in code | ✅ |
| Self-test: from the full belt, dequeue (7 served, front 2), enqueue 6 → slot 1, back 1 | `examples.json.selftest` (asserted) | ✅ |
| Use when / not when (order of arrival, level by level; undo → stack; most urgent → heap) | lesson `recognise` | ✅ |
| Lesson example titles: Design Circular Queue, Implement Queue using Stacks, Sliding Window Maximum | lesson `examples` | ✅ |

Not claimed: anything about how real print spoolers are built (the printer is the lesson's own metaphor only).
