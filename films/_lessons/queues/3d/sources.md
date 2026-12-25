# Sources

- Python documentation, `collections.deque`: https://docs.python.org/3/library/collections.html#collections.deque
  ("list objects … incur O(n) memory movement costs for pop(0) and insert(0, v)"; deque appends and pops from either side in approximately O(1)). Fetched 2026-12-07.
- Wikipedia, "Circular buffer": https://en.wikipedia.org/wiki/Circular_buffer (no shuffling on consume; full vs empty: keep a count or leave a slot unused). Fetched 2026-12-07.
- The site's own lesson data: `content/topics/queues.json` (via `../data/lesson.json`) and the tracer outputs `../data/circular/trace.json`, `../data/window-max/trace.json`.
- Voice: Gemini TTS (Charon narrator; Leda for Tara, Puck for Arjun). No music, ambience or third-party SFX are used.
