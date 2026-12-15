# linked-lists/merge-sorted (short; Stage track "Merge two sorted lists", id `merge`)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:44, no cue/camera warnings, lint 0), review rounds r1/r1b/r1c (stills) + r2 (draft board) ✔, draft render ✔, motion_check PASS.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/linked-lists__merge-sorted-prompt.md`; inbox `inbox-gemini/linked-lists__merge-sorted/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Two trains (ch. The problem) | s01a, Tara s01b | 0 | evening fair, three tracks: train A 1 3 5 (back), empty main line, train B 2 4 6 (front); signs A / B; "one train, in order" | 16 s |
| s02 A dummy and a tail | s02a | 0 | carriages fold into node boxes; Tara · a, Arjun · b; the dummy and the coral tail pill on the main line; the Stage's 3 loop rules (compare / attach / advance) | 16 s |
| s03 Zipping (ch.) | s03a, s03b, s03c | 1-15 | full pace: "1 ≤ 2 → A", carriage 1 rolls onto the main line behind the dummy (B rolls up a slot), tail slides on; "3 > 2 → B", 2 rolls up from B, tail follows; then ▸▸ step counter 7 → 15: 3, 4, 5 join, a runs off the end; merged 0 → 5 / 6 | 27 s |
| s04 The leftover (ch.) | s04a, s04b | 16-17 | "a = null", rule "Stop when either list is null"; predict on frame 16 (leftover-list: which list still has nodes?), held 2.5 s; answer "From list B": 6 rolls on in one move | 18 s |
| s05 One sorted train (ch.) — SIGNATURE "the zip" | s05a, Arjun s05b | 18 | cut to rail height beside the main line; the dummy fades (the trace drops it), head on 1; low tracking dolly as a found-green wave runs 1 → 6 → null; crane up as the boxes turn back into carriages and the roofs read teal, indigo, teal, indigo, teal, indigo (A's and B's carriages interleaved); 1 → 2 → 3 → 4 → 5 → 6; O(m + n) / O(1) | 17 s |
| s06 Your turn | s06a | 18 | end card, Stage · Merge two sorted lists | 9 s |

Words: 206 (narrator 190, Tara 9, Arjun 7). Character lines: 2.

Truth: every value from `data/trace.json` via `code/make_data.py` (`scenes/data.js`): node values, pointers a / b / tail / head, the compare chip (the trace's `vars.a`, `vars.b`), the merged count (the trace's gauge "Nodes merged"), the predict (frame 16, `leftover-list`) and its answer, the result. `make_data.py` maps each node of the trace's Merged part to the A/B node it is (the node the moved pointer left; the leftover list on frame 17), so the carriage that rolls onto the main line is the real node.
Time/space: **the lesson template does not give them for this tracer** (`content/topics/linked-lists.json` → `template.tracer` is `linked-lists/reverse`, O(n) / O(1)). They come from the same lesson's worked example "Merge Two Sorted Lists" (`examples[]`): O(m + n) time, O(1) space. `make_data.py` uses the template when its tracer matches and falls back to that example otherwise.
Rig: `scenes/merge.js` (fractional-frame rig like the pilot's): three tracks, A and B keep their fronts level with the next free slot on the main line, so each splice is one short roll; links come straight from each frame (rows keep their own links, the main line draws the Merged part's).
End card: shows the Stage track label exactly as on the site, "Merge two sorted lists" (the track id is `merge`). If the owner wants the short form "Merge", change the pill in `s06.js` and the last line of s06a together.
Known: the trace keeps A's and B's original links on the Stage (spliced nodes shown greyed in place); the film moves the spliced carriage itself onto the main line (the real splice), so the Stage and the film differ in that one way. A carriage rolling between tracks passes through no other carriage (the fronts sit level with the free slot).
Known (review): in the low signature shot the far labels (4, 5, 6, null) sit close together, which is the depth of the shot; the zip pattern in the roofs is colour (teal A, indigo B) with no letter on each roof, but the A/B tracks and signs carry the same meaning, and on the gray board the roofs read as two greys. Draft: `films/_shorts/linked-lists__merge-sorted.stand-in/out/draft.mp4`; boards `…stand-in/keyframes/r2/` (board, phone, gray); motion_check RESULT PASS.
