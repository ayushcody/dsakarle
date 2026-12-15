# sliding-window/max-sum-k (short, 3D remake) · Stage track "Fixed size (k)" (id fixed, tracer max-sum-k)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:43, 103.4 s, no cue/camera warnings or notes, lint 0), snapshot review rounds ✔ (r1, r2), draft render + motion check PASS (two rounds), board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/sliding-window__max-sum-k-prompt.md`; inbox `inbox-gemini/sliding-window__max-sum-k/`).
This replaces the old flat 2D short with the same id (`content/films/sliding-window__max-sum-k.json`, `public/films-media/sliding-window__max-sum-k/`) at publish time; those files were not touched.

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Three trees at a time (ch. The problem) | s01a, Tara s01b | 0 | the lesson film's cut-away carriage; trees carrying 2 1 5 1 3 2 slide past the coral-rimmed window one step at a time; "the biggest sum of 3 in a row?" | 16 s |
| s02 Add one, drop one | s02a | 0 | carriage dissolves, trees sink, tiles rise; the rim comes down to wrap k = 3 tiles, then empties; Tara · left, Arjun · right; the Stage's 4 rules (init, expand, shrink, record) on the rule card | 20 s |
| s03 Fill the window (ch. Watch it run) | s03a | 1-4 | +2 +1 +5 over Arjun's tile, window sum 2 → 3 → 8; full: first best 8 | 13 s |
| s04 One too many (ch. Pause) | s04a, s04b (gap 2.5) | 4-7 | predict on frame 4 (expand-or-shrink), held; answer "Expand, then shrink from the left": +1, −2, sum 7, best stays 8 | 19 s |
| s05 Five, one, three (ch. The best window) — SIGNATURE | s05a, Arjun s05b | 8-14 | ▸▸ frames 8-13 on the words that name them; done (14); the camera glides down to eye level, the green frame grows into a train window and trees grow behind 5 1 3; "best: 5 + 1 + 3 = 9"; time O(n) · space O(1) | 26 s |
| s06 Your turn | s06a | 14 | end card at dusk, Stage · Fixed size (k) | 9 s |

Truth: every value from `data/trace.json` (copied from `films/_lessons/sliding-window/data/max-sum-k/`) via `code/make_data.py` → `scenes/data.js`.
**Cost source:** the lesson template (`content/topics/sliding-window.json`, `template.tracer` = sliding-window/max-sum-k): O(n) time, O(1) space.
World: `scenes/rail.js` copied unchanged from `films/_lessons/sliding-window/3d-v2/scenes/`; `scenes/sw.js` (shared rig, identical in the three Sliding Window shorts), `scenes/cards.js` (series HUD, from the window-max short; predict card max-width 940 px).
213 words, 2 character lines (Tara, Arjun). Predict: frame 4, tag expand-or-shrink.
Known: the rim's descent in s02 passes through an odd half-way pose for ~1 s (wash on the floor ahead of the rails); the two pills share a row only when Tara and Arjun stand far enough apart, otherwise Arjun's drops a row.
