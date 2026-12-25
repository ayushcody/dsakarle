# queues/enqueue-dequeue (short) · Stage track "Circular queue" (tracer circular)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:43, 102.8 s, no cue/camera warnings or notes, lint 0), review rounds ✔ (7 snapshot rounds), draft render + motion check PASS (3085 frames), board/phone ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/queues__enqueue-dequeue-prompt.md`; inbox `inbox-gemini/queues__enqueue-dequeue/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Six spots (ch. The problem) | s01a, Tara s01b | 0 | the fair's sushi belt (fair.js): six spots in a ring, front/back flags; 'first in, first out · 6 spots' | 16 s |
| s02 Two flags | s02a | 0 | the ring lays out straight, slots 0-5, front at 0, back at 5; Stage rules (enqueue / dequeue) on the rule card | 17 s |
| s03 Watch it run (ch.) | s03a, s03b | 1-7 | enqueue 4 (back wraps 5 → 0), dequeue 4, dequeue refused (empty); fast-forward ▸▸ 7, 2, 9, 5 join | 22 s |
| s04 The wrap (ch.) | s04a, s04b (gap 2.5) | 8-9 | 8 joins on slot 5; predict on frame 8 (where-back-goes), answer 'slot 0 · (5 + 1) % 6 = 0'; 3 lands on slot 0 | 17 s |
| s05 Full (ch.) — SIGNATURE | s05a, Arjun s05b | 10 | enqueue 6 refused ('still in use'); the row curls back into a ring, camera glides over it while a found-green wave runs 7 → 2 → 9 → 5 → 8 → 3; cost card; 'queue: 7 → 2 → 9 → 5 → 8 → 3' | 22 s |
| s06 Your turn | s06a | 10 | dusk at the fair, end card, Stage · Circular queue | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); time "O(1) per enqueue or dequeue" and space "O(k) for a buffer of k slots" from the Queues lesson template (template tracer = circular).
209 words. Known: 'Enqueue' / 'Dequeue' and 'mod' are listed as risky words in the prompt.
