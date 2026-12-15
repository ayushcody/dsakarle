# graphs/kruskal

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, five snapshot review rounds, draft render + motion_check, board reviewed. Waiting for Gemini voice.
Stand-in length: 106.6 s (1:47); 211 words; 12 clips (Tara 2). Stage track: `kruskal` "Kruskal: cheapest edges, no cycles" (preset "Cheapest edges, skipping cycles").
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/graphs__kruskal-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Pave the valley (ch. The problem) | s01a, Tara s01b | 0 | Six villages, eight dirt tracks draw themselves with price pills; Tara at 0. | 15 s |
| s02 Cheapest first | s02a | 0 | Houses sink away; sorted edge chips dock at the bottom; total counter; the Stage's 5 rules in its words. | 19 s |
| s03 One-two (ch. Watch it run) | s03a-b | 0-3 | Full pace: 1-2 considered (coral, ends indigo), find, take: green, total 1. | 11 s |
| s04 A cycle? (ch. Pause and predict) | s04a-c | 4-15 | ▸▸ 4-12 (0.42 s/frame), total 8; edge 0-1 (4): the trace's predict on frame 13 held 2.5 s; answer "Skip it (cycle)" with the path 0-2-1 glowing; 0-1 red. | 26 s |
| s05 Paving the valley (ch. The result) — SIGNATURE | s05a-b, Tara s05c | 16-22 | 2-3 skipped, 4-5 taken, done at 5 edges, total 13. Golden hour, low glide along the valley floor: the five taken tracks pave (thick green surface rolling end to end) in sorted order while the total meter counts 1, 3, 5, 8, 13; cycle tracks and 3-5 sink into the grass; cost card; Tara. | 26 s |
| s06 Your turn | s06a | 22 | End card over the paved valley, Stage · Kruskal: cheapest edges, no cycles. | 9.5 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: O(E log E) time · O(V + E) space. Not on the Graphs page, so read off the site's own `content/code/graphs/kruskal.py` (one `sorted(edges…)`, then a find on both ends per edge; parent + sorted list), asserted in make_data.py.
Known (for the owner): the site's kruskal.py uses a plain find without union by size, so worst case its finds are O(V) each; the card's note says "the sort; then one find per edge end" and the O(E log E) holds with the Union-Find track's find.
