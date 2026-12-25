# graphs/union-find

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check, board reviewed. Waiting for Gemini voice.
Stand-in length: 105.4 s (1:45); 210 words; 12 clips (Tara 2). Stage track: `union-find` "Union-Find: who is connected?" (preset "Friends join up").
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/graphs__union-find-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Six villages (ch. The problem) | s01a, Tara s01b | 0 | Six villages in a row, no roads; "1 connected to 4 ?" pill on Tara's line. | 12 s |
| s02 Follow the pointers | s02a | 0 | Houses sink away; parent row 0..5, groups counter 6; the Stage's 4 rules in its words, the node row below the card. | 18 s |
| s03 Zero and one (ch. Watch it run) | s03a-b | 0-3 | Full pace: find 0 / find 1 (green roots); 1 glides under 0, amber arrow 1→0, groups 5. Villages move to the trace's own tree layout each frame. | 15 s |
| s04 Already friends? (ch. Pause and predict) | s04a-c | 4-16 | ▸▸ 4-9 (0.45 s/frame); 3's walk 3→2→0, path compression swings 3's arrow to 0; 4 joins. Pair 1-4: the trace's predict on frame 14 held 2.5 s; answer "Yes, same group"; skip. | 30 s |
| s05 One group (ch. The result) — SIGNATURE | s05a-b, Tara s05c | 17-20 | 5 hangs under 0, groups 1. "Everyone points home": camera cranes over root 0, lantern beads run up every arrow into 0 left to right, villages turn green, 0 blooms; strip "groups 6 → 5 → 4 → 3 → 2 → 1" from the trace; cost card; Tara. | 21 s |
| s06 Your turn | s06a | 20 | End card over the green group, Stage · Union-Find: who is connected? | 9.5 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); node positions and arrows are the trace frame's own `pos` / `arrows`.
Cost: O(log n) per find · O(n) space. Not on the Graphs page, so read off the site's own `content/code/graphs/union-find.py` (union by size: `if size[ra] < size[rb]` → trees at most log2 n tall; parent + size arrays), asserted in make_data.py. O(log n) is the union-by-size upper bound (path compression only lowers it).
Known: groups counter sits bottom right (moved from top right so the predict card has room). Fixed 2026-12-16: in s05, during Tara's line, node 0 is clear of the cost card.
Review fix 2026-12-16: the s02/label fixes above; rebuilt (no cue/camera warnings), lint 0 errors, fresh draft, motion_check PASS, new board reviewed. Narration unchanged.
