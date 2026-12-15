# dynamic-programming/edit-distance (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (105.2 s, no cue/camera warnings or notes, lint 0), review rounds r1-r4 ✔, draft render (1:45) + motion_check PASS, board/phone/gray ✔. Waiting for Gemini voice.
Stand-in length: 105.2 s (1:45); 215 words; 11 clips. Track: `edit-distance` "Edit distance: insert, delete or replace".
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/dynamic-programming__edit-distance-prompt.md`).
World: the Dynamic Programming film's hill fort (`scenes/fort.js`, `tree.js` copied unchanged); the short's own rig is `scenes/table.js` (same slate board as the LCS short, own copy), `sign.js` (the stone letter-block sign), `cards.js`.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 The wrong sign (ch. The problem) | s01a, Arjun s01b | 0 | a stone sign of letter blocks spells h o r s e in the fort yard; "should spell" r o s above it; the three tools insert · delete · replace | 15 s |
| s02 The table | s02a | 0-1 | board by the wall; horse flies to the row headers, ros to the column headers; row 0 / col 0 count up; the Stage's 3 rules | 18 s |
| s03 One cell (ch. One cell) | s03a, s03b | 1-10 | zoomed on the corner: dp[1][1] h vs r at full pace, reads diagonal 0, up 1, left 1 (amber arrows) → 1 + min = 1, a replace; then frames 4-9 faster; predict on frame 10 | 24 s |
| s04 Fast-forward (ch.) | s04a (gap 2.5), s04b | 11-31 | answer "Copy the diagonal" (o = o, copy 1); ▸▸ fast-forward 12-31 with step counter | 19 s |
| s05 Three edits (ch.) — SIGNATURE | s05a, Tara s05b, s05c | 32 | corner 3 found-green; the cheapest path back lights cell by cell; camera pulls down to the sign in front of the board and the sign is re-carved on each spoken edit (its cell flashes coral): block h turns over to r (replace), block r sinks (delete), block e sinks (delete); r o s slide together, green; cost card | 22 s |
| s06 Your turn | s06a | 32 | dusk, end card, Stage · Edit distance: insert, delete or replace | 8 s |

Predict: frame 10 (`copy-or-edit`): "dp[2][2] compares o (row) with o (column). Copy the diagonal, or 1 + the smallest neighbour?" → "Copy the diagonal", held 2.5 s.
Truth: every value from `data/trace.json` via `code/make_data.py`; the walk-back path and its three edits (replace h→r, delete r, delete e: horse → rorse → rose → ros) come from `code/examples.py`, which asserts its dp table equal to the trace's and its path ops against the trace.
Cost: the lesson template runs unique-paths, not edit distance, but it is the same m x n table, so its "O(m · n)" time and space are used (15 letter pairs → 15 cells, from examples.json, asserted equal to the trace's 'check' frames).
Known issues: in the signature's wide shot the sign's letters are small (the board stays fully in frame above it); the op labels on the bottom line carry the edits.
