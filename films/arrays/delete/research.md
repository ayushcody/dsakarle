# Research: arrays/delete (short)
Numbers come from `data/trace.json` (delete index 1 of [7,3,9,4,1], result [7,9,4,1], 3 numbers slid). "Mirror image of insert", O(n), and "nothing moves at the end" come from lesson `template.notes[0]` and `notes[2]`; "never copy over a number that has not moved" from `conceptQuiz[3]`. No outside claims; no web verification needed.

## Cost card

`cost` = time O(n), space O(1). Source: narration; arrays template.notes[4].
