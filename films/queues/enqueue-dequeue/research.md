# Research: queues/enqueue-dequeue (algorithm short)

All numbers come from `data/trace.json` (6 slots, ops enqueue 4, dequeue, dequeue, enqueue 7, 2, 9, 5, 8, 3, 6; result: served 4, refused 2, queue 7, 2, 9, 5, 8, 3) and are checked by `node films/_kit/check-storyboard.mjs films/queues/enqueue-dequeue`.
Rule names "Full? Refuse the newcomer" and "Empty? Refuse, there is nobody to serve" are the trace anchors, spoken verbatim. The other three anchors contain `%` and `=`; they are paraphrased in speech ("5 plus 1, mod 6") because the checker's rule-cue match needs the literal symbols (see report).
O(1) per operation and O(k) space come from `template.time` / `template.space` in `content/topics/queues.json`.

## Claims the site does not already make
None. Every sentence restates the trace or the lesson template.

## Dropped
Nothing needed dropping.

## Method note
No web claims in this short, so no sources are needed.
