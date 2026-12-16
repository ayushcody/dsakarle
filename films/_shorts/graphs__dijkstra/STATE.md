# graphs/dijkstra

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check, board reviewed. Waiting for Gemini voice.
Stand-in length: 106.4 s (1:46); 215 words; 11 clips (Tara 2). Stage track: `dijkstra` "Dijkstra: cheapest route first" (preset "A detour beats a short hop").
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/graphs__dijkstra-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 The cheapest way (ch. The problem) | s01a, Tara s01b | 0 | Morning valley: six villages, seven roads draw themselves with length pills; Tara at 0; road 0-1 (4) glows coral on her line. | 15 s |
| s02 Settle the closest | s02a | 0 | Houses sink away; "cost 0 / cost ∞" tags; dist row docks top right beside the rules card (bottom from s03 on), camera aimed so every cost tag clears the card; the Stage's 5 rules in its words. | 20 s |
| s03 From zero (ch. Watch it run) | s03a-b | 0-6 | Full pace: pick 0, settle (teal), road 0-1 → 4, road 0-2 → 1 (amber). | 16 s |
| s04 The detour (ch. Pause and predict) | s04a-b | 7-10 | Pick and settle 2; road 2-1 coral, 1 ringed; the trace's predict on frame 8 held 2.5 s; answer "Yes, it is cheaper: 1 + 2 = 3 beats 4"; 1's cost 4 → 3. | 19 s |
| s05 Cheapest routes (ch. The result) — SIGNATURE | s05a-b, Tara s05c | 11-26 | ▸▸ step counter 11-25 (0.4 s/frame); finish dist 0 3 1 8 9 14. Golden hour, camera cranes up: from 0 lantern beads run along the green route roads timed by the distances (one length unit = fixed time), each village blooms green as the light arrives; unused roads 0-1 and 3-4 sink; cost card; Tara by village 1. | 27 s |
| s06 Your turn | s06a | 26 | End card over the valley at dusk, Stage · Dijkstra: cheapest route first. | 9.5 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: O(V²) time · O(V + E) space. Not on the Graphs page (no template/worked example for this tracer), so read off the site's own `content/code/graphs/dijkstra.py` (array scan for the closest node: up to V picks × V scan; adjacency lists + dist/done), asserted in make_data.py.
Known: the trace has several predicts; the short uses frame 8's (the detour). Houses pop (not sink) in the s02 morph.
Review fix 2026-12-16: the s02/label fixes above; rebuilt (no cue/camera warnings), lint 0 errors, fresh draft, motion_check PASS, new board reviewed. Narration unchanged.
