# Sources (Heaps film)
- Site content: `content/topics/heaps.json` (hook, shape, mentalModel, glossary, recognise, template.notes, examples, conceptQuiz),
  `content/curriculum.json` (prereqs: trees, arrays), `films/_lessons/heaps/data/{push,pop,kth-largest}/trace.json`, `films/_lessons/heaps/research.md`.
- Python docs, heapq: https://docs.python.org/3/library/heapq.html ("heap[0] is the smallest item"; unqualified "heap" means a min-heap; heapify is linear time). Fetched 2026-12-09.
- cppreference, std::priority_queue: https://en.cppreference.com/w/cpp/container/priority_queue ("constant time lookup of the largest (by default) element, at the expense of logarithmic insertion and extraction"; std::greater makes the smallest the top). Fetched 2026-12-09.
- Java SE 21, PriorityQueue: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html ("The head of this queue is the least element"; O(log(n)) offer/poll, constant-time peek). Fetched 2026-12-09.
- Wikipedia, Heap (data structure): https://en.wikipedia.org/wiki/Heap_(data_structure) (complete tree of n nodes has floor(log2 n) + 1 levels; array layout 2i+1, 2i+2).
- Voice: recorded by the user (Gemini TTS in Google AI Studio: Charon narrator, Leda for Tara, Puck for Arjun), imported with `import_voice.py`. No sound effects or music are used.
