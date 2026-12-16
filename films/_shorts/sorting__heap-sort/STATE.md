# sorting/heap-sort

Status: storyboard, scenes, stand-in build (no cue/camera warnings), lint 0, four snapshot review rounds, draft render + motion_check PASS, board reviewed. Waiting for Gemini voice.
Stand-in length: 106.0 s (1:46); 211 words; 12 clips.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/sorting__heap-sort-prompt.md`; inbox `inbox-gemini/sorting__heap-sort/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Biggest first (ch. The problem) | s01a, Tara s01b | 0 | Tara's desk: six papers 4 10 3 5 1 7 drop in; on 'the biggest first' the 10 lifts. | 16 s |
| s02 A heap of papers | s02a | 0 | Copies of the papers fly up onto the chalkboard as a tree (index 0 on top, 1 and 2 below, 3 4 5 below them), chalk lines between parents and children; the heap bracket on the desk row; the Stage's rules appear as named: build, compare with the bigger child, swap and sink. The tree is labelled "as a tree" until the trace's tree first satisfies the heap rule (frame 10), "max-heap" from there to frame 30, "sorted" on frame 31 (read from the frames in hp.js). | 15 s |
| s03 Build the heap (ch. Watch it run) | s03a, s03b, s03c | 1-5 | Full pace, frames 1-5: i on 3 (coral), child 7 (indigo): they swap, 3 sinks; i on 10, its bigger child 5; the predict card on frame 4; answer: stop, 10 stays. | 22 s |
| s04 Biggest off the top (ch. Biggest off the top) | s04a, s04b | 6-12 | 4 sinks below 10, then below 5 (frames 6-10): the heap is built, 10 on top. SIGNATURE (frames 11-12): the coral 10 lifts off the top in a high arc, trades places with 3, then drops onto slot 5 at the back of the desk row, which turns green; the bracket shrinks; counter 'placed at the back' 1 / 6. | 19 s |
| s05 Again and again (ch. Again and again) | s05a, s05b, Arjun s05c | 13-31 | Fast-forward frames 13-31 with the step counter: 3 sinks, 7 lifts off; then 5, 4 and 3, each lifting off the top and dropping to the back; the tree empties; a found-green wave along 1 3 4 5 7 10; cost card. | 26 s |
| s06 Your turn | s06a | 31 | End card over the veranda at golden hour: 'Step through it yourself' with the Stage track name 'Heap sort'. | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). Cost: time O(n log n), extra space O(1). Neither the Sorting template (its tracer is merge-sort) nor the Sorting worked example covers heap sort, so it is derived from the Heaps lesson template (content/topics/heaps.json: 'O(log n) per push or pop', and heaps.json says 'pop n times is heap sort') plus the site's in-place code content/code/sorting/heap-sort.py (O(1) extra). Both are asserted in make_data.py. Please confirm this source is acceptable.
Known: This cost source is the caveat above. (Fixed 2026-12-16: the s04 camera glide now keeps the root paper clear of the rule card.) The trace's done frame (31) puts all six values back in the tree, so the finished tree reappears all green in s05 and s06 (as on the Stage). Still open: the s02 rules card touches the blank top edge of the root paper (its value is clear).
Review fix 2026-12-16: the s02/label fixes above; rebuilt (no cue/camera warnings), lint 0 errors, fresh draft, motion_check PASS, new board reviewed. Narration unchanged.
