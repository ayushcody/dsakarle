# heaps/kth-largest

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, snapshot review rounds r1-r4, draft render + motion_check PASS, board (board/phone/gray) reviewed after the last fix. Waiting for Gemini voice.
Stand-in length: 104.3 s (1:44); 209 words; 11 clips.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/heaps__kth-largest-prompt.md`; inbox `inbox-gemini/heaps__kth-largest/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 The fourth largest (ch. The problem) | s01a, Tara s01b | 0 | Evening at the clinic: nine blank cards drop onto the cork board; each number appears as it is said (3 2 3 1 2 4 5 5 6); Tara asks her line. | 14 s |
| s02 Keep only four | s02a | 0 | Five faint card spots appear as a small tree (the 5th, over-k spot pinkish); 'k = 4'; heap size 0 / 4; the Stage's three rules appear as named (push / pop the smallest / root is the k-th largest). | 17 s |
| s03 Fill it up (ch. Watch it run) | s03a, s03b, s03c | 1-6 | Full pace: each card copies down from the stream (coral) and climbs past bigger parents: 3; 2 to the root; 3; 1 all the way up; 2 makes five (red cord, counter 5 / 4 red). Predict on frame 5, held 2.5 s; answer frame 6: the root 1 lifts out over the top (amber) to the doctor's door, the last card takes the root. | 30 s |
| s04 Push, then pop (ch. Push, then pop) | s04a | 7-14 | Fast-forward with the step counter: 4 in / 2 out, 5 in / 2 out, 5 in / 3 out, 6 in / 3 out; the heap ends 4 5 5 6. | 12 s |
| s05 The root is the answer (ch. The answer) — SIGNATURE | s05a, s05b, Arjun s05c | 15 | The podium: the four survivors lift off the tree onto four wooden steps, largest highest (6, 5, 5, 4); the camera glides round and down to the lowest step, where the 4 (the root) lights found-green, '4th largest'. Cost card O(n log k) time · O(k) space. Arjun's line. | 22 s |
| s06 Your turn | s06a | 15 | End card over the clinic, lamps lit: 'Step through it yourself', Stage · K-th largest. | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). The trace's push/pop frames each hold a whole push or pop; make_data.py re-runs the textbook sift-up / sift-down on the stream ids (values repeat) to get the in-between swaps and asserts every result equals the trace's heap array. The podium order is the final heap sorted largest first.
Cost: the Heaps lesson's worked example 'Kth Largest Element in an Array' (content/topics/heaps.json, tracer heaps/kth-largest, same preset): O(n log k) time, O(k) space (asserted in make_data.py). "the heap never grows past k plus one" is from the lesson's Kth Largest in a Stream example.
Predict: frame 5 (`push-then-pop`): "The heap now holds 5 numbers and k = 4." — shown with the trace prompt's question shortened to "Keep all, or pop?"; answer "Pop the smallest · 5 is more than k = 4."
Known: the predict card hides the heap size counter while it is up (it is wide). The podium steps are a film-only prop (not on the Stage). The tree shows no array row (as in the lesson film's s08).

Fix 2026-12-15: the nine stream cards now drop in from 0.1 s (blank; each number still appears as it is spoken), so the board is never empty after ~0.5 s. Predict card shortened to "5 numbers in the heap, k = 4. Keep all, or pop?" (same meaning as the trace's prompt), so the heap-size counter now stays on screen. Rebuilt, lint 0, draft re-rendered, motion_check PASS, board re-checked.
