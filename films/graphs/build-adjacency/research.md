# Research: graphs/build-adjacency (algorithm short)

Data: `data/trace.json` (preset "Undirected: a diamond with a tail", n = 5, edges 0-1, 0-2, 1-3, 2-3, 3-4; 17 frames; result adj [[1,2],[0,3],[0,3],[1,2,4],[3]]). One predict pause at frame 2, tag `both-ways`.
Every number is checked by `node films/_kit/check-storyboard.mjs films/graphs/build-adjacency`; "node 3's list has 3 entries" is declared in `numbers_ok` from `trace:result.adj.3.length`.

## Already made by the site
Adjacency list as one list of neighbours per node, undirected edges stored twice, O(V + E) space, directed edge stored once (`mentalModel.glossary`, `mentalModel.definition`, `template.notes`, `conceptQuiz[0]`).

## Claims the site does not make
None. The short makes no outside claim; no web check was needed.

## Dropped
Nothing.

## Method note
Nothing was searched for this film.
