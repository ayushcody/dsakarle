# sliding-window/longest-unique (short) · Stage track "Longest without repeats" (id no-repeats, tracer longest-unique)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:44, 104.2 s, no cue/camera warnings or notes, lint 0), snapshot review rounds ✔ (r1, r2), draft render + motion check PASS (two rounds), board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/sliding-window__longest-unique-prompt.md`; inbox `inbox-gemini/sliding-window__longest-unique/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 No letter twice (ch. The problem) | s01a, Tara s01b | 0 | cut-away carriage; trees lettered a b c a b c b b slide past the window; "the longest stretch with no repeats?" | 17 s |
| s02 A set of letters | s02a | 0 | morph to letter tiles; Tara · left, Arjun · right; the Stage's rules (init, check, shrink, expand, record) | 18 s |
| s03 Three new letters (ch. Watch it run) | s03a | 1-9 | check a / add / length 1; b, length 2; c, length 3; the counter's set {a b c} | 12 s |
| s04 A repeat (ch. Pause) | s04a, s04b (gap 2.5) | 10-14 | the second a lifts in coral; predict on frame 10 (expand-or-shrink), held; answer "Shrink from the left": −a, +a, length 3 ties | 20 s |
| s05 a, b, c (ch. The longest) — SIGNATURE | s05a, Arjun s05b | 15-39 | ▸▸ frames 15-38 (24 frames, 0.5 s / 0.46 s apart from two anchor phrases); done (39): the camera cranes up high over the whole row while the window slides back to a b c in found-green with a wave; "longest: a b c · length 3"; time O(n) · space O(min(n, alphabet size)) | 29 s |
| s06 Your turn | s06a | 39 | end card at dusk, Stage · Longest without repeats | 9 s |

Truth: every value from `data/trace.json` (from `films/_lessons/sliding-window/data/longest-unique/`) via `code/make_data.py`.
**Cost source:** the template runs max-sum-k and no example has this tracer, so time/space come from the lesson's own worked example matched by title, 'Longest Substring Without Repeating Characters' (content/topics/sliding-window.json): O(n) time, O(min(n, alphabet size)) space. Narration: "O of n time, and the set never outgrows the alphabet".
215 words, 2 character lines. Predict: frame 10, tag expand-or-shrink.
Known: the single letters "a" are the main voice risk (letter name AY vs the article), listed first in the prompt; transcribe and diff carefully. The crane shot shows the cast small at the far end of the row.
