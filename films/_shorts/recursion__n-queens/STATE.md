# recursion/n-queens (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (103.4 s, no cue/camera warnings or notes, lint 0), review rounds r1-r5 ✔, draft render (1:43.4) + motion_check PASS, board/phone/gray ✔. Waiting for Gemini voice.
Stand-in length: 103.4 s (1:43); 210 words; 11 clips. Track: `n-queens` "N-Queens: place, check, backtrack".
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/recursion__n-queens-prompt.md`; inbox `inbox-gemini/recursion__n-queens/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Four queens (ch. The problem) | s01a, Arjun s01b | 0 | Arjun's stall at the fair, the empty 4 x 4 board on the ground; four queens drop in; one hops on and shows her attack lines (row, column, diagonals); Arjun's dare | 16 s |
| s02 Place, check, backtrack | s02a | 0 | camera rises to the Stage's grid (rows 0-3, cols 0-3); the Stage's 4 rules as named: try / conflict / safe / backtrack | 18 s |
| s03 The first dead end (ch. Watch it run) | s03a, s03b | 1-18 | full pace: (0,0) safe; row 1 col 0 attacked (same column), col 1 (same diagonal), col 2 safe; row 2: cols 0-3 attacked, X by X; predict on frame 18 | 19 s |
| s04 Back up a row (ch. Backtrack) | s04a (gap 2.5), s04b | 19-62 | answer "Backtrack to the row above": row 1's queen lifts away, col 3 safe; then ▸▸ fast-forward frames 22-62, one cue per frame 0.31 s apart, step counter | 24 s |
| s05 Four safe queens (ch.) — SIGNATURE | s05a, Tara s05b, s05c | 63-65 | (3,2) safe; low glide while each queen's attack lines run to the edge and touch no other queen; all four turn found-green; Tara reads 1, 3, 0, 2; cost card | 19 s |
| s06 Your turn | s06a | 65 | dusk, end card, Stage · N-Queens: place, check, backtrack | 8 s |

Predict: frame 18 (`backtrack-or-continue`): "Column 3 is attacked. Row 2 has no columns left to try. What happens next?" → "Backtrack to the row above", held 2.5 s.
Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); the attacker and the queen taken off are read from the trace's own `say`.
Cost: the Recursion lesson gives **no** N-Queens cost and its template runs subsets, so no time big-O is named. **Space** O(n) is the lesson template's backtracking note (template.notes[1]: "Extra space is the call stack plus the path, both at most n deep: O(n)"; here the path is cols). **Time** is shown as a growth picture from `code/examples.py` → `examples.json` (the Stage's own code with a counter, n = 4 asserted equal to the trace's 26 'try' frames): 26 squares tried, not all 4⁴ = 256 one-per-row boards (n = 8: 876 vs 16,777,216, in examples.json, not on screen).
Known issues: the fast-forward (frames 22-62) is timed from "Now faster" at a fixed 0.31 s per frame (≥ 0.3 s), not word by word; if the real s04b read is much shorter than 12.4 s the last frames run into the scene tail (still inside s04). The rule card is hidden during the fast-forward (the step counter shows instead). The signature's low angle briefly puts Tara out of frame; she fades back for her line.
