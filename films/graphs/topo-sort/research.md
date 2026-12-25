# Research: graphs/topo-sort (algorithm short; also the main track of the graphs lesson film)

Data: `data/trace.json` (preset "Course plan (a valid order)", n = 6, edges 0>1, 0>2, 1>3, 1>4, 2>4, 3>5, 4>5; 21 frames; result order 0..5). One predict pause at frame 9, tag `joins-queue` (node 4 has indegree 2: does it join? Answer: no, told in the next beat). Numbers are checked by `node films/_kit/check-storyboard.mjs films/graphs/topo-sort`.
Two lesson tracks (`order` and `cycle`) use this tracer; the lesson film's `order` track is this same run, so only one short is filmed.

## Already made by the site
Indegree, queue, order, cycle when fewer than n nodes come out, time O(V + E) with the reason (every node queues once, every edge removed once) (`template.time`, `template.notes[0]`, `template.notes[3]`).

## Claims the site does not make
None in the short.

## Dropped
Nothing.

## Method note
No web check was needed.
