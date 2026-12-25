# Research: two-pointers/pair-sum (algorithm short)

All numbers come from `data/trace.json` (preset `nums = [1, 2, 4, 6, 8, 10, 15]`, `target = 18`, result `[5, 6]`), checked by
`node films/_kit/check-storyboard.mjs films/two-pointers/pair-sum`. Rule names are the trace `anchors`, with `nums[left]` read as "nums of left".
The anchor `done` ("Return the positions (or [-1, -1])") is not cued as a rule: its bracketed text cannot be spoken so that the checker's normaliser matches it.
Declared `numbers_ok`: "21" (hook paragraph 1) and "1" (template notes: n - 1, "counting from 1").

## Claims the site already makes
O(n) time and O(1) space (`template.time/space`); at most n - 1 steps (`template.notes[1]`); "only numbers that can't be part of an answer are dropped" (`template.notes[0]`); 21 pairs for seven prices (`hook.paragraphs[0]`).

## Claims the site does not make
None. 

## Dropped
Nothing needed dropping. Searches (WebSearch, standard mode; WebFetch was not used, so only search result summaries were read). Results were tutorials and blog posts, not primary references. Two Sum II on sorted input with converging pointers in O(n) is described consistently by DZone (https://dzone.com/articles/the-two-pointers-technique) and interviewing.io (https://interviewing.io/two-pointers-interview-questions); this only corroborates the site's own statement.
