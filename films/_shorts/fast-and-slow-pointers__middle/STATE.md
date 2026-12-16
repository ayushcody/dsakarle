# fast-and-slow-pointers/middle (short; Stage track "Find the middle", id `middle`)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:37, 97.4 s, no cue/camera warnings, lint 0), review rounds r1-r2 (stills) + board (draft) ✔, draft render ✔, motion_check PASS; boards `…stand-in/keyframes/board/` (board, phone, gray) ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/fast-and-slow-pointers__middle-prompt.md`; inbox `inbox-gemini/fast-and-slow-pointers__middle/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 The middle stone (ch. The problem) | s01a, Tara s01b | 0 | clear morning, low beside the head: five stones to the gate (null); hook "Flag the middle stone, no counting" | 17 s |
| s02 One step, two steps | s02a | 0 | wide: 1 2 3 4 5 → null (the last arrow coral as it is named); pills, head; the Stage's 3 rules (init / check / move) | 20 s |
| s03 Lap one (ch.) | s03a | 1-2 | check; slow to 2 on its words, fast jumps two stones to 3 | 12 s |
| s04 Fast runs out (ch.) | s04a, s04b (gap 2.5) | 3-5 | lap two: slow 3, fast 5 (the last node); predict on frame 4 (`keep-going`: Yes, another lap / No, stop), held; answer No, stop: 5 → null and the null box flash coral | 19 s |
| s05 Exactly halfway (ch. The middle) — SIGNATURE | s05a, Arjun s05b | 6 | 3 found-green, a green "middle" flag plants on it; low lateral dolly while two arcs spring from the head: teal to 3 "slow: 2 steps", indigo to 5 "fast: 4 steps"; O(n) / O(1) | 21 s |
| s06 Your turn | s06a | 6 | end card, Stage · Find the middle | 9 s |

Words: 197 (narrator 179, Tara 9, Arjun 9). Character lines: 2. The trace is short (7 frames), so the film keeps the full 6-scene structure at 97 s with every frame at full pace (no fast-forward needed).

Truth: every value from `data/trace.json` via `code/make_data.py` (`scenes/data.js`): node values, null at the end, slow / fast per frame, the found mark (3), the predict (frame 4, `keep-going`, options and answer from the trace), the anchors. The signature's "2 steps" / "4 steps" are the links from the head to slow's and fast's last nodes, counted from the trace's links in `make_data.py`.
Time/space: **the lesson template does not run this tracer** (`template.tracer` is `fast-and-slow-pointers/cycle`). They come from the lesson's worked example "Middle of the Linked List" (`examples[]`): O(n) / O(1).
Known: "With two middles, slow stops on the second" is from the Stage's own `done` anchor ("the second one if two"); this preset has one middle, so it is said, not shown.
Known (review): on the gray board the found-green 3 reads only a little darker than the other stones (the green "middle" flag carries the meaning too). Draft: `films/_shorts/fast-and-slow-pointers__middle.stand-in/out/draft.mp4`.
Draft re-rendered 2026-12-16 from the current sources (97.5 s, lint 0, motion_check PASS). Fixed: s02 camera pulled back so Tara's pill is whole; counter raised to the top right; s04/s05 framing lowered so the predict card clears Arjun's head and the "middle" flag clears the rule card.
