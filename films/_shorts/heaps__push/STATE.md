# heaps/push

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check PASS, board reviewed (board/phone/gray). Waiting for Gemini voice.
Stand-in length: 106.0 s (1:46); 209 words; 13 clips.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/heaps__push-prompt.md`; inbox `inbox-gemini/heaps__push/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Six new cards (ch. The problem) | s01a, Tara s01b | 0 | Evening clinic; six blank cards drop into the 'to push' column, each number appears as it is spoken (5 3 8 6 2 4); Tara asks. | 16 s |
| s02 Climb to your place | s02a | 0 | Empty min-heap: board for the tree, six array slots 0-5 on the shelf; the Stage's rules (append / compare / swap) appear as named; slot 0 glows. | 15 s |
| s03 First pushes (ch. Watch it run) | s03a-s03d | 1-9 | Full pace: 5 flies in and settles; 3 lands, compares with parent 5 (i / parent pills), swaps, settles at the root; 8 lands under 3; predict on frame 8 ("8 sits under its parent 3. Swap, or stop?") held 2.5 s; answer: stop, 3 < 8. | 27 s |
| s04 The long climb (ch. All the way up) — SIGNATURE | s04a, s04b | 10-18 | 6 settles under 5; 2 lands at index 4 and the camera cranes up with it as it swaps past 5 then 3; each climbed cord lights found-green, a 'climbed 1 → 2' pill rides beside it; 2 pulses on the root. | 16 s |
| s05 Smallest on top (ch.) | s05a, s05b, Arjun s05c | 19-24 | Fast-forward with step counter: 4 swaps past 8, stops under 2; result row 2 3 4 6 5 8 in green; cost card O(log n) time · O(1) extra space. | 23 s |
| s06 Your turn | s06a | 24 | End card: Stage · Push (sift up). | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); the 'climbed' counts come from the trace's swap frames.
Cost: from the Heaps lesson template (content/topics/heaps.json). Its tracer is heaps/pop, not push, but its time line names push itself: "O(log n) per push or pop"; space "O(n) for the heap, O(1) extra for each repair". Asserted in make_data.py.
Known: the rule card is hidden during the climb (frames 14-17) so the low crane can show the whole tree; the narration says each step. The result row and step pill sit over the shelf's index digits (as in the other heap shorts). The last queued card (4) is partly behind the counter during s04.
