# tries/insert

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, four snapshot review rounds, draft render + motion_check PASS, board (colour, phone, gray) reviewed. Waiting for Gemini voice.
Stand-in length: 103.1 s (1:43); 202 words; 13 clips.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/tries__insert-prompt.md`; inbox `inbox-gemini/tries__insert/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Four words, one trail (ch. The problem) | s01a, Tara s01b | 0 | Midday at Arjun's signpost trail: the lone root post rises; the four word tiles cat car card dog drop in as named; on "start the same" the c of cat, car and card lights coral. | 14 s |
| s02 Roads of letters | s02a | 0 | The root post sinks into the Stage picture's root node on the kraft board; the camera rises; the Stage's 5 rules (anchors start, check, create, step, mark) appear as named; the node pointer lands on the root. | 15 s |
| s03 Cat builds a path (ch. Watch it run) | s03a, s03b | 0-10 | Full pace: check (coral), create (amber node + road), step (teal path, pointer moves) for c, a, t; the ring on cat. Rule card = the frame's anchor, counter 'nodes' 1 -> 4, word strip 'insert c a t'. | 16 s |
| s04 Share the road (ch. Share the road) | s04a, s04b, s04c | 11-19 | Car back at the root (11); predict card on frame 11 "Is there already an edge for c from the root?", held 2.5 s; answer "Yes: reuse it"; car walks the c and a roads (teal, nodes stays 4), only r is created (amber), ringed; nodes 5. | 21 s |
| s05 Shared roads glow (ch. Shared roads) — SIGNATURE | s05a, s05b, s05c, Arjun s05d | 20-42 | Fast-forward with '▸▸ step N of 42' (card 0.4 s/frame, dog 0.38 s/frame); done (42): '13 letters → 8 new nodes · 5 shared'. SIGNATURE: the picture folds back into the signpost trail in warmer light, the camera glides down to trail height, the three shared roads c, a, r glow teal with ride counts ×2 ×2 ×1 over their letter signs, the word posts' lanterns light one by one; cost card 'O(L) per word · O(total letters) space'; Arjun's line. | 29 s |
| s06 Your turn | s06a | 42 | End card over the lantern-lit trail: 'Step through it yourself', Stage · Insert words. | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js): layout from the last frame's nodes in the site's edgeLabels order; the shared-road counts (c ×2, a ×2, r ×1) are counted from the trace's reuse 'check' frames and asserted to sum to the done frame's "5 letters rode on shared edges" (13 letters, 8 nodes made likewise asserted).
Cost: the Tries lesson template (content/topics/tries.json; its tracer is tries/insert, this short's tracer): time "O(L) per word, O(total letters) for all of them", space "O(total letters) in the worst case, less when words share starts" (asserted in make_data.py).
Chapters: The problem (s01), Watch it run (s03), Share the road (s04), Shared roads (s05).
Known: dog's fast-forward runs at 0.38 s/frame (just under the 0.4 aim) so frame 41 lands before "Thirteen"; retime on the real voice if it has room. In s05 the word tiles fade as the picture folds back into the trail (mid-morph they show briefly in plain colours). The end card covers the left of the trail (as in the other shorts).
