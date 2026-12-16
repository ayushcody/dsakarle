# fast-and-slow-pointers/cycle-start (short; Stage track "Find the cycle start", id `cycle-start`)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:45, 105.1 s, no cue/camera warnings, lint 0), review rounds r1-r2 (stills) + board (draft) ✔, draft render ✔, motion_check PASS (after one fix: the end of s05 now holds the overhead shot; a low grazing view made the cinder track's white edge line shimmer); boards `…stand-in/keyframes/board/` (board, phone, gray) ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/fast-and-slow-pointers__cycle-start-prompt.md`; inbox `inbox-gemini/fast-and-slow-pointers__cycle-start/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Where does it begin? (ch. The problem) | s01a, Tara s01b | 0 | the fog gone; high over the square: 4 8 15 16 23 42 and the U from 42 back into the row (coral as it is named); "?" over the junction; hook "Where does the loop begin?" | 16 s |
| s02 Two phases | s02a | 0 | the values named one by one; pills; the Stage's 3 rules (move / reset / walk) | 19 s |
| s03 Phase one (ch.) | s03a, s03b | 1-12 | lap one full pace (8 / 15, not the same); ▸▸ step counter: 15 / 23; 16 while fast runs 42's link round the U to 15; both on 23 (the trace's mark), "met here" | 18 s |
| s04 Phase two (ch.) | s04a, s04b (gap 2.5) | 13-15 | slow jumps back to the head 4; both one step: 8 / 42; predict on frame 14 (`where-they-meet`), held; answer: fast round the U, slow one hop, both land on 15 (found) | 20 s |
| s05 The loop's entry (ch. The entry) — SIGNATURE | s05a, Arjun s05b | 16 | crane straight over the junction; the two equal roads light at once: 4 → 8 → 15 teal "2 steps", 23 → 42 → 15 indigo "2 steps"; found-green ring pulses from 15; O(n) / O(1) | 23 s |
| s06 Your turn | s06a | 16 | end card, Stage · Find the cycle start | 9 s |

Words: 214 (narrator 197, Tara 7, Arjun 10). Character lines: 2. The trace has 2 predicts (frames 13 and 14); the film pauses on frame 14 (`where-they-meet`) and says frame 13's point ("from here both take just one step") in the narration.

Truth: every value from `data/trace.json` via `code/make_data.py` (`scenes/data.js`): node values, the loop entry (15, the tail's link), slow / fast per frame, the marks (23 met on frame 12, 15 found), the predict and its answer (n2 = 15), the anchors. The signature's two "2 steps" are counted link by link from the trace's links (head → entry, meeting node → entry) in `make_data.py`.
Time/space: **the lesson template does not run this tracer** (`template.tracer` is `fast-and-slow-pointers/cycle`). They come from the lesson's worked example "Linked List Cycle II" (`examples[]`): O(n) / O(1).
Known: "met here" is the film's handwritten note for the trace's first-meeting mark (the Stage annotates frame 13 "first meeting").
Known (review): Tara's pill is hidden for about 2 s while she jumps back to the head (s04), because the camera is still panning and it would be cut at the left edge. Draft: `films/_shorts/fast-and-slow-pointers__cycle-start.stand-in/out/draft.mp4`.
Draft re-rendered 2026-12-16 from the current sources (105.2 s, lint 0, motion_check PASS). Fixed: the slow/fast counter sits at the top right (s03, s04), clear of node 42 and Arjun.
