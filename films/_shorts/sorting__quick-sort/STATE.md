# sorting/quick-sort

Status: storyboard, scenes, stand-in build (no cue/camera warnings), lint 0, three snapshot review rounds, draft render + motion_check PASS, board reviewed. Waiting for Gemini voice.
Stand-in length: 105.1 s (1:45); 215 words; 10 clips.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/sorting__quick-sort-prompt.md`; inbox `inbox-gemini/sorting__quick-sort/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Where does five go? (ch. The problem) | s01a, Tara s01b | 0 | Tara's desk: eight papers 4 7 1 6 2 8 3 5 drop in; on 'the last one, five' the 5 lifts and turns coral. | 16 s |
| s02 Pivot, scan, swap | s02a | 0 | The camera rises to the Stage's picture: nums on the desk with indexes 0-7; the Stage's rules appear as named: pivot, scan, swap. | 15 s |
| s03 The first pass (ch. Watch it run) | s03a, s03b | 1-5 | Full pace, frames 1-5: pivot 5 coral; 4 joins the small side (teal), i moves on; 7 waits (indigo); 1 swaps with 7; 6 waits. The predict card on frame 5: j lands on 2 next. | 19 s |
| s04 Final place (ch. Final place) | s04a, Arjun s04b | 6-9 | SIGNATURE: the answer (2 swaps left, frame 6), 8 waits (7), 3 swaps in (8); then frame 9: the camera glides low to slot 4 as the pivot 5 lifts high and lands in slot 4, turns found-green, and a green frame snaps round it. Counter 'in final place' 1 / 8. | 22 s |
| s05 Every pivot lands (ch. Every pivot lands) | s05a, s05b | 10-26 | Fast-forward frames 10-26 with the step counter: the left side (indexes 0-3) gets pivot 3, then 2; 1 is alone; the right side gets pivot 7; each lands green; a found-green wave along 1..8; cost card. | 25 s |
| s06 Your turn | s06a | 26 | End card over the veranda at golden hour: 'Step through it yourself' with the Stage track name 'Quick sort'. | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). Cost: average O(n log n), worst O(n²), space O(log n) stack, from the Sorting lesson template's notes ('Quick sort is O(n log n) on average and O(n²) in the worst case ... O(log n) stack space'); the template's own tracer is merge-sort, so the cost is parsed from that note (asserted in make_data.py).
Known: None blocking. Fast-forward s05 runs frames 10-26 anchored to words; re-check pacing on the real voice.
