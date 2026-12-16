# trees/dfs-order

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, four snapshot review rounds, draft render + motion_check PASS, board reviewed (board/phone/gray) after the last visual fix. Waiting for Gemini voice.
Stand-in length: 104.0 s (1:44); 211 words; 10 clips. Stage track: `dfs` "Depth-first: pre / in / post" (preset "Pre-order: node first").
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/trees__dfs-order-prompt.md`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Down one branch first (ch. The problem) | s01a, Tara s01b | 0 | Lantern night in the clearing: the six lanterns hang from the festival tree (7; 2, 9; 5, 1, 4); the left branch rings coral on "each branch"; card "write every lantern, one branch at a time"; Tara's line. | 14.5 s |
| s02 Three moves | s02a | 0 | The lanterns lower into the Stage's tree (links, null stubs); the Stage's three rules land as named, in its own words: Visit / Recurse into the left child / Recurse into the right child. | 14.9 s |
| s03 Down the left (ch. Watch it run) | s03a-c | 0-10 | Full pace: curr pill hops 7 → 2 → 5, lanterns light as written, the sticky-note call stack grows (dfs(7), dfs(2), dfs(5)), out row fills 7 2 5; null stubs light on the base frames. Predict on frame 8 (held 2.5 s): "Out: 7, 2, 5. Next lantern?" → "1 · 2's right child"; then 1 is written (10). | 27.4 s |
| s04 Faster (ch. Fast-forward) | s04a | 11-24 | Fast-forward with "▸▸ step N of 25": 1's nulls, climb to 7, right to 9, its null left, right to 4, its nulls; every call returns and the stack empties. | 19.0 s |
| s05 Pre-order (ch. The result) — SIGNATURE | s05a, Arjun s05b | 25 | A green garland threads the lanterns in output order 7 2 5 1 9 4, each lantern turning green as it is reached, while the camera glides round; the out row lands green; cost card O(n) time · O(h) space; Arjun's in-order line. | 20.3 s |
| s06 Your turn | s06a | 25 | End card over the hanging lanterns: "Step through it yourself", Stage · Depth-first: pre / in / post. | 8.0 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). Cost: Binary Trees lesson template (content/topics/trees.json), whose tracer is this one (trees/dfs-order): O(n) time, O(h) space.
Known: the garland is a single 3D tube, so near the 5 and the 4 it passes in front of the lantern rims for a moment. The narration names pre-order only (the preset the trace runs); in-order is Arjun's closing hint.

Review fix 2026-12-16: rebuilt on the current tk.js; s02 rule chips raised so chip 3 clears node 4; curr stands right of node 1 (it covered 5) and fades across when it changes side. Narration unchanged. Draft re-rendered (104.0 s), no cue/camera warnings, lint 0, motion_check PASS, board re-checked.
