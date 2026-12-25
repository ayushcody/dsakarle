# dynamic-programming/lcs (short)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (105.2 s, no cue/camera warnings or notes, lint 0), review rounds r1-r4 ✔, draft render (1:45) + motion_check PASS (3158 frames), board/phone/gray ✔. Waiting for Gemini voice.
Stand-in length: 105.2 s (1:45); 215 words; 11 clips. Track: `lcs` "LCS: matching two strings".
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/dynamic-programming__lcs-prompt.md`).
World: the Dynamic Programming film's hill fort (`scenes/fort.js`, `tree.js` copied unchanged); the short's own rig is `scenes/table.js` (slate board of stone cells), `banners.js`, `cards.js`.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Two banners (ch. The problem) | s01a, Tara s01b | 0 | two cloth banners on the fort wall, Tara's A B C B (teal), Arjun's B C A B (indigo); letters lit as read; A then B lit coral in both | 18 s |
| s02 The table | s02a | 0-1 | slate board rises; the letters fly from the banners to the row/column headers; row 0 / col 0 fill with 0; the Stage's 3 rules (base / match / mismatch) | 17 s |
| s03 One cell (ch. One cell) | s03a, s03b | 1-16 | camera zoomed on the top-left corner: dp[1][1] A vs B at full pace, up and left cells amber with arrows, keeps the bigger (0); then rows fill faster (frames 4-15); predict on frame 16 | 21 s |
| s04 Fast-forward (ch.) | s04a (gap 2.5), s04b | 17-33 | answer "Match: diagonal + 1" (diagonal arrow, 1 + 1 = 2); ▸▸ fast-forward 18-33 with step counter; corner lands on 3 | 17 s |
| s05 Read it back (ch.) — SIGNATURE | s05a, Arjun s05b, s05c | 34-39 | corner 3 found-green; low corner camera glides diagonally across the board while the walk-back lights its path and each matched letter flies out of its cell into the "one LCS" card: B, C, B; Arjun reads it; cost card | 24 s |
| s06 Your turn | s06a | 39 | dusk, end card, Stage · LCS: matching two strings | 8 s |

Predict: frame 16 (`match-or-max`): "dp[2][4] compares the letter B (row) with the letter B (column). How is it filled?" → "Match: diagonal + 1", held 2.5 s (gap_before on s04a).
Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); the 16 letter pairs and the walk-back come from `code/examples.py` (dp table asserted equal to the trace's, pairs asserted equal to its 16 'check' frames).
Cost: the lesson template (content/topics/dynamic-programming.json) runs unique-paths, not LCS, but it is the same m x n table, so its time "O(m · n)" and space "O(m · n)" are used with its note "Time is the number of states times the work per state" (16 letter pairs → 16 cells, each filled once).
Known issues: the s03 speed-up (frames 4-15) runs about 0.33-0.39 s per frame, a little under the 0.4 s aim. The "one LCS" card sits just above the board's top edge in the signature's wide frame.
