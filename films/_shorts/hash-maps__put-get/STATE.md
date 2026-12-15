# hash-maps/put-get (short) · Stage track "Put & get" (tracer put-get)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:39, 98.9 s, no cue/camera warnings or notes, lint 0), review rounds ✔ (4 snapshot rounds), draft render + motion check PASS (2968 frames), board/phone ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/hash-maps__put-get-prompt.md`; inbox `inbox-gemini/hash-maps__put-get/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Five shelves (ch. The problem) | s01a, Tara s01b | 0 | the village library (library.js): one five-shelf bookcase, the brass hash machine, Tara | 15 s |
| s02 Hash, then walk | s02a | 0 | shelves numbered 0-4 (buckets); machine shows 'key % 5'; Stage rules (init / hash / walk / insert / update / found / missing) on the rule card | 17 s |
| s03 Put (ch.) | s03a | 1-4 | key card into the machine, '12 % 5 = 2', beam to bucket 2, 12:a slides in; 8:b to bucket 3; 'entries stored' counter | 12 s |
| s04 Collision (ch.) | s04a, s04b (gap 2.5), s04c | 5-10 | put 17 c → bucket 2; predict on frame 5 (collision) 'Chain it after 12' / 'Overwrite 12'; compare, 17:c chains; put 12 d: a becomes d (amber) | 24 s |
| s05 Get (ch.) — SIGNATURE | s05a, Tara s05b | 11-18 | get 17 → c (green); get 22 → nothing (red); camera glides in low along shelf 2 while the other shelves dim and 17:c glows found-green; cost card | 22 s |
| s06 Your turn | s06a | 18 | dusk in the library, end card, Stage · Put & get | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). **Cost source:** the Hash Maps lesson template runs two-sum, not put-get, so there is no put-get template; the short uses the template's per-lookup part "O(1) per lookup on average" and its space "O(n)" (make_data.py asserts the split).
199 words. Known: single-letter values (a, b, c, d) are the voice risk, listed in the prompt. The machine's 'key % 5' display is wider than its window in s02 (reads fine). The falling key card's label floats at the left edge for ~1 s in s04 when the machine is half off-frame.
