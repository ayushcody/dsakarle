# tries/prefix-search (Stage track "autocomplete", label "Autocomplete")

Status: storyboard, scenes, stand-in build (no cue/camera warnings/notes), lint 0, five snapshot review rounds (keyframes r1-r5), draft re-rendered after the last fix, motion_check RESULT PASS, board (board/phone/gray) reviewed. Waiting for Gemini voice.
Stand-in length: 103.9 s (1:44); 209 words; 11 clips.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/tries__prefix-search-prompt.md`; inbox `inbox-gemini/tries__prefix-search/`).
Trace: `data/trace.json` = `films/_lessons/tries/data/autocomplete/trace.json` (tracer tries/prefix-search, preset 0 'Autocomplete: prefix "car"', 11 frames). The site's second track on this tracer, "Word or just a prefix?", shares this film (catalogue repeat); the end card names "Autocomplete".

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Type car (ch. The problem) | s01a, Tara s01b | 0 | Morning at Arjun's signpost trail (the trace's trie, cat car card dog, as posts and sandy roads); Tara's phone: she types C, A, R; the four word posts light as they are named. | 15.6 s |
| s02 A trail of letters | s02a | 0 | The trail morphs into the Stage's trie on the kraft board (posts sink into node discs, roads become edges with letters, double rings pulse); camera rises to the Stage view; the Stage's 4 rules appear as named (start / check / step / collect). | 18.8 s |
| s03 Follow the letters (ch. Watch it run) | s03a, s03b, s03c | 1-7 | Full pace: C edge checked (coral) then followed (teal), A, R; node pointer steps down; 'letters matched' 0-3, query chips c a r turn teal; predict card on frame 6 (is 'car' a stored word or just a prefix?), held 2.5 s; answer (frame 7): a stored word, 'car' has a double ring. | 27.4 s |
| s04 Collect below (ch. Collect every word) | s04a | 7-9 | Prefix mode: car joins the list (8), then down the d road, card (9); counter 'words found' car card. | 13.4 s |
| s05 Car and card (ch. The answer) — SIGNATURE | s05a, s05b, Arjun s05c | 10 | Dusk: the picture rises back into the signpost trail as the camera glides down beside Tara; lanterns light one by one along C, A, R (teal), then the car and card posts bloom found-green with brass rings pulsing; cat and dog stay dark; phone chips car, card pop up; result 'car · card · 3 steps · 2 visits'; cost card; Arjun's line. | 20.8 s |
| s06 Your turn | s06a | 10 | End card over the lit trail at dusk: 'Step through it yourself', Stage · Autocomplete. | 8.0 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js): words, query, layout (site child order from edgeLabels), marks, pointer, gauge, words found, '3 steps, then we visited 2 nodes' (asserted against the done frame's say).
Cost: the Tries template's tracer is tries/insert, not this one, so the cost is the template's own autocomplete note (content/topics/tries.json, template.notes[5]): "Autocomplete is two phases: O(L) to reach the prefix's node, then a depth-first walk over everything below it." On screen: "O(L) to reach the prefix · then 1 visit per node below"; spoken: "Reaching the prefix takes O of L steps, here three. Then one visit for every node below it." Arjun's "however many words are stored" is the topic definition's "O(L) steps ... however many words are stored". No space claim is spoken or shown (data.js carries the template's "O(total letters)" for the trie, unused).
Predict: frame 6, tag is-word: "We reached 'car'. Is 'car' a stored word or just a prefix?" → "A stored word".
Known: the predict and rule cards (top centre) cover the root node of the trie while shown; in s05 the found-green car→card road is large in the foreground during the glide. In the trace, frame 9 does not mark the car→card edge visited, so it stays unmarked in s04 (as on the Stage); s05/s06 colour it found to show the bloom.

Fix 2026-12-15: counter caption raised to 44 px (cards.js); the phone's "To: cousin" line is dropped in s01/s05 (world.js left unchanged). Rebuilt (no warnings), lint 0, draft re-rendered, motion_check PASS, board re-checked.

Review fix 2026-12-16: s03 counter caption on two lines, so it clears "Is there an edge for the next letter?"; the node pointer stands further left, off the edge letter being checked (ac.js, s02-s04). Still known: the predict card and the s04 rule card cover the root (and part of c); the query card touches the card node's ring in the predict hold. Narration unchanged. Draft re-rendered (103.9 s), no cue/camera warnings, lint 0, motion_check PASS, board re-checked.
