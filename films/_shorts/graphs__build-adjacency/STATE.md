# graphs/build-adjacency

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check PASS, board reviewed (after the last visual fix). Waiting for Gemini voice.
Stand-in length: 101.6 s (1:42); 203 words; 11 clips (Tara 2). Stage track: `lists` "Build the lists" (preset "Undirected: a diamond with a tail").
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/graphs__build-adjacency-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Five signposts (ch. The problem) | s01a, Tara s01b | 0 | Morning valley: the trace's five villages, its five two-way roads draw themselves and pulse on "both ways"; a blank signpost rises by each village; Tara's line. | 16 s |
| s02 One list per node | s02a | 0 | Houses sink away: villages = nodes, roads = edges (faded: not stored); 'deg 0' badges; neighbour-lists card docks right with five empty rows; the Stage's 4 rules land in its words. | 19 s |
| s03 Edge zero to one (ch. Watch it run) | s03a-b | 0-3 | Full pace: edge 0-1 coral; 1 into row 0, 0 into row 1 (amber); rule card per step. | 17 s |
| s04 What else? (ch. Pause and predict) | s04a-b | 4-6 | Edge 0-2; 2 into row 0; the trace's predict on frame 5 (both-ways), held 2.5 s; answer "Also add it to the other list"; 0 into row 2. | 16 s |
| s05 Every road, twice (ch. The result) — SIGNATURE | s05a-b, Tara s05c | 7-16 | ▸▸ step counter 7-15 (0.45 s/frame); done: "5 edges → 10 entries". The picture folds back into the valley at golden hour, the camera glides along the roads while two lantern beads leave both ends of every road at once and cross; each signpost fills with its list (→ 1 2 …); cost card; Tara reads village 3's signpost (→ 1 2 4, ringed coral). | 24 s |
| s06 Your turn | s06a | 16 | End card over the valley, Stage · Build the lists. | 9.5 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: O(V + E) time · O(V + E) space. The Graphs page has no template or worked example for this tracer, so: space from the page's mental model ("an adjacency list takes O(V + E) space"); time read off the site's own code `content/code/graphs/build-adjacency.py` (V empty lists, one loop over the E edges). Both asserted in make_data.py.
Known: houses pop (not sink) in the s02 morph and the s05 fold, as in the lesson film's s04. The trace has many predicts; the short uses frame 5's (both-ways).
