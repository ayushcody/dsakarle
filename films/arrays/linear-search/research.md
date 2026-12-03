# Research: arrays/linear-search (short)
Numbers come from `data/trace.json` (find 4 in [7,3,9,4,1], found at index 3 after 4 slots). "Nothing tells you where the value might be", "not found means all n slots", and "a sorted array can do better with binary search" come from lesson `conceptQuiz[4]` and `template.notes[3]`. "Return minus 1 if missing" is the tracer's `done` rule text. No outside claims; no web verification needed.

## Cost card

`cost` = time O(n), space O(1). Source: narration; searching template.notes[3].
