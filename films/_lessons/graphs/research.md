# Research: graphs (lesson film)

Data: `data/lesson.json` and six traces. Main track is `order` (graphs/topo-sort, preset "Course plan"; 21 frames; one predict pause at frame 9, tag `joins-queue`). Chosen over `lists` (the first track) because the hook, template pseudocode and quiz all pay off in the topological order; `lists` is covered by the picture beat in one sentence and by its own short. The `cycle` track's last frame (11) is shown in one beat (it is the run's answer frame). Dijkstra, Union-Find and Kruskal get one sentence, no frames. The `build-adjacency` and `topo-sort` shorts are filmed once (`films/graphs/`); `order`/`cycle` share the topo-sort tracer, `lists` is build-adjacency.

## Already made by the site
Course hook, aha, cities-and-roads metaphor and click sentence, shape scene and callouts, recognise use/not-when (tree, bfs-dfs), traps (flip LeetCode's [a, b] pair; undirected edge needs both lists: `template.notes`, `conceptQuiz`), time/space O(V + E), matrix V squared (`template`, `mentalModel.definition`).

## Claims the site does not make
| # | Claim | Beat | Status | Source |
|---|---|---|---|---|
| 1 | "Build tools run their tasks in an order that respects dependencies, and that order is a topological sort." (hedged: "for example") | s01c | Verified, search summaries only. | arXiv, "A model and framework for reliable build systems" (dependencies as a DAG, scheduling by repeatedly running a task with no incoming edges): https://arxiv.org/pdf/1203.2704 · UW CSE 403 lecture on build systems (in-degree ordering): https://courses.cs.washington.edu/courses/cse403/19wi/lectures/lecture09-build-systems.pdf |
| 2 | "Kahn's algorithm is a standard way to find a topological order." | s01c | Verified, search summaries only. | Wikipedia, Topological sorting: https://www.wikipedia.org/wiki/Topological_sort |

Other uses in s01c (roads, friends, web pages, dependencies) are the site's own `recognise.useWhen`.

## Dropped
- Specific tools (make, Gradle, npm) as users of Kahn's algorithm: sources say real tools also use DFS-based sorts, so no tool is named.
- Any claim about parallel scheduling or critical paths: not needed.

## Method note
Only WebSearch result summaries were available (WebFetch not used); a reviewer should open the URLs once before Gate 1 sign-off.
