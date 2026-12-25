# Sources (Trees film)

- Lesson content: `content/topics/trees.json`, `content/curriculum.json` (prereqs: recursion).
- Traces: `films/_lessons/trees/data/dfs/trace.json` (trees/dfs-order), `data/level/trace.json` (trees/level-order),
  `data/depth/trace.json` (trees/max-depth).
- Wikipedia, "Tree (abstract data type)": trees are drawn with descendants going downwards, root at the top:
  https://en.wikipedia.org/wiki/Tree_(abstract_data_type) (opened 2026-12-09)
- Python documentation, `sys.getrecursionlimit` / `sys.setrecursionlimit` (the limit on the interpreter stack, RecursionError):
  https://docs.python.org/3/library/sys.html (opened 2026-12-09); the default of 1000 is checked by running `code/examples.py`.
- No third-party images, music or sound effects are used. The world is built in code (`scenes/world.js`).
