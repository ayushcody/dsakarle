# queues/window-max (short) · Stage track "Window maximum (deque)" (tracer window-max)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:44, 104.2 s, no cue/camera warnings or notes, lint 0), review rounds ✔ (4 snapshot rounds), draft render + motion check PASS (3127 frames), board/phone ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/queues__window-max-prompt.md`; inbox `inbox-gemini/queues__window-max/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Biggest of three (ch. The problem) | s01a, Tara s01b | 0 | Arjun's stall score board: 1 3 -1 -3 5 3 6 7; a coral window of 3 slides | 14 s |
| s02 A deque of candidates | s02a | 0 | three deque pads below the row ('deque (indexes)'), Tara at the front; Stage rules (expire / pop-back / push / record) on the rule card | 19 s |
| s03 Watch it run (ch.) | s03a | 1-5 | 1 pushed; 3 arrives, 1 popped from the back; -1 waits; first max 3 | 17 s |
| s04 Five arrives (ch. Pause) | s04a, s04b (gap 2.5) | 6-12 | ▸▸ fast steps: -3 waits, index 1 expires from the front; predict on frame 9 (pop-back-or-keep), answer 'Pop it: it is smaller'; -1 goes too, 5 alone | 24 s |
| s05 Every max (ch.) — SIGNATURE | s05a, Arjun s05b | 13-26 | ▸▸ fast-forward to the end; camera glides along the row while a found-green wave lights every max; cost card; 'maxima: 3 3 5 5 6 7' | 21 s |
| s06 Your turn | s06a | 26 | end card, Stage · Window maximum (deque) | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). **Cost source:** the Queues lesson template runs the circular tracer, not window-max, so the template has no cost for this algorithm; time "O(n)" and space "O(k) for the deque, plus the output" come from the lesson's own examples entry "Sliding Window Maximum" (tracer window-max) in content/topics/queues.json. The narration says "O of k space for the deque".
215 words. Known: 'deque' (DECK) is the main voice risk, listed first in the prompt; the label 'deque (indexes)' touches the right edge for ~1 s in s03 at its widest.
