# graphs/topo-sort

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check PASS, board reviewed (after the last visual fix). Waiting for Gemini voice.
Stand-in length: 106.1 s (1:46); 214 words; 11 clips (Tara 2). Stage track: `order` "Course order" (the tracer's second track `cycle` "Spot the cycle" is a repeat of this film, not covered by it).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/graphs__topo-sort-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Six courses (ch. The problem) | s01a, Tara s01b | 0 | Morning valley: six villages = courses, one-way roads; road 0→1 pulses on "take this one first"; Tara's line. | ~13 s |
| s02 Count the locks | s02a | 0 | Houses sink away; one padlock per incoming arrow, "in N" badges; the Stage's 5 rules land in its words. | ~20 s |
| s03 Zero goes first (ch. Watch it run) | s03a-b | 0-6 | Full pace: queue/order rows; 0 queued, taken, its roads go, locks drop, 1 and 2 join. | ~15 s |
| s04 Does four join? (ch. Pause and predict) | s04a-b | 7-10 | Take 1; 3 joins; road 1→4 coral, 4 ringed; the trace's predict on frame 9 held 2.5 s; answer "No, it still waits" (4: 2 locks → 1). | ~16 s |
| s05 Every arrow points forward (ch. The result) — SIGNATURE | s05a-b, Tara s05c | 11-20 | ▸▸ step counter 11-19 (0.42 s/frame); finish: order 0 1 2 3 4 5. The villages slide into one line in that order, top-down camera; every arrow is redrawn as an arc, all pointing right, green; "every arrow points forward →"; cost card; Tara's line. | ~29 s |
| s06 Your turn | s06a | 20 | End card over the line of villages, Stage · Course order. | ~9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: O(V + E) time · O(V + E) space, from the Graphs page's own template for tracer graphs/topo-sort.
Known: houses pop (not sink) in the s02 morph, as in the lesson film. The trace has several predicts; the short uses frame 9's.
