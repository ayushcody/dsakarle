# heaps/pop

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check PASS, board reviewed (board/phone/gray) after the last visual fix. Waiting for Gemini voice.
Stand-in length: 103.5 s (1:44); 208 words; 11 clips. Stage track: `pop` "Pop (sift down)".
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/heaps__pop-prompt.md`; inbox `inbox-gemini/heaps__pop/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Who goes in next? (ch. The problem) | s01a, Tara s01b | 0 | Evening clinic, the doctor's door lamp 'now calling'; the seven cards 2 4 3 6 5 9 7 drop onto the cork board as the heap tree; the 2 lifts on Tara's line. | 15.6 s |
| s02 Take the top | s02a | 0 | The array drops onto the shelf (index 0-6); root 2 green, last card 7 coral as named; the Stage's rules appear as named: take / find the smaller child / swap and keep sinking. | 18.8 s |
| s03 Through the door (ch. First pop) — SIGNATURE | s03a, s03b | 1-3 | The lamp lights, root 2 found-green (1); the 2 sails across the clinic through the doctor's door as the camera glides after it, then 7 jumps from the last slot into the root and the last slot folds away, heap size 6 (2); 7 (i) with children 4 and 3 (3). | 20.5 s |
| s04 Swap or stop? (ch. Swap or stop?) | s04a, s04b | 4-8 | Predict on frame 4 (held 2.5 s): '7 is above its smaller child 3. What happens next?'; answer 'Swap and sink further · 3 < 7'; 7 sinks to index 2; its one child 9 is bigger; 7 stays (green). | 15.6 s |
| s05 Again, faster (ch. Again, faster) | s05a, s05b, Arjun s05c | 9-18 | Fast-forward with '▸▸ step N of 18': 3 through the door, 9 to the root, sinks below 4 then 5, stops; done: 'popped 2 3 smallest first', the 9's path cords glow green; cost card O(log n) time · O(1) extra space. | 24.3 s |
| s06 Your turn | s06a | 18 | End card over the clinic as the lamps warm: 'Step through it yourself', Stage · Pop (sift down). | 8.7 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). Cost: Heaps lesson template (content/topics/heaps.json), whose tracer is this one (heaps/pop): 'O(log n) per push or pop' and 'O(1) extra for each repair' (asserted in make_data.py).
Known: the predict prompt is the trace's own wording, one long line (1560 px wide card); the heap-size counter hides while it shows. During the 7's jump to the root (s03, ~42 s) the moving tree card passes in front of the 3 for a few frames. The array index digits are at the 40 px floor and partly hidden by the cards (as in the lesson film).

Fix 2026-12-15: predict card reads the trace's question with "What happens next?" replaced by "Swap, or stop?" (the trace's two options), now one line (~1200 px), so the heap-size counter stays on screen. Rebuilt, lint 0, draft re-rendered, motion_check PASS, board re-checked.
