# sorting/bubble-sort (short) · Stage track "Bubble sort" (track id bubble, tracer sorting/bubble-sort)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:40, 100.1 s, no cue/camera warnings or notes, lint 0), review rounds ✔ (snapshots r1-r2, boards board and board2), draft render (re-rendered after the last visual fix) + motion check PASS, board/phone/gray ✔. Draft: `../sorting__bubble-sort.stand-in/out/draft.mp4`.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/sorting__bubble-sort-prompt.md`; inbox `inbox-gemini/sorting__bubble-sort/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Only neighbours (ch. The problem) | s01a, Tara s01b | 0 | morning veranda, five papers askew on Tara's desk (5 1 4 2 8) hop as named; 'Only neighbours may swap' | 16 s |
| s02 Compare, swap, pass | s02a | 0 | papers straighten into the row (0-4) before the chalkboard; Arjun → j, Tara → end; rule card cycles the Stage's 5 rules; counter pass / swapped | 17 s |
| s03 Pass one (ch.) | s03a | 1-9 | pairs ring coral, the bigger card arcs over the back on each swap: 5 travels to index 3; 8 settles in the green 'settled' frame | 13 s |
| s04 Faster (ch.) | s04a, s04b, s04c (gap 2.5) | 10-20 | ▸▸ step N of 21; pass two (4 and 2 swap, 5 settles), pass three (no swap); predict on frame 19 (sorted-yet: "Can we stop?"), answer "Yes, stop now" (frame 20) | 24 s |
| s05 Bubbling up (ch.) — SIGNATURE | s05a, Arjun s05b | 21 | camera glides to the right end; the settled numbers rise in pass order 8 (pass 1), 5 (pass 2), 4 (pass 3) with green pills, then settle; sorted [1, 2, 4, 5, 8]; O(n²) time · O(1) space | 21 s |
| s06 Your turn | s06a | 21 | late light, end card, Stage · Bubble sort | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js): cells, marks, window, vars (end, j, swapped), pass count, settle order (check frames).
Draft re-rendered 2026-12-16 from the current sources (100.1 s, lint 0, motion_check PASS). Fixed: the pass/swapped counter is 50 px higher (s02-s05), clear of the "settled" tag.
**Cost source:** NOT in the lesson (the Sorting template runs merge-sort and its notes cover insertion/merge/quick only). Standard costs, web-checked: Wikipedia "Bubble sort" infobox (worst/average O(n²) comparisons and swaps, O(1) auxiliary space) and its line that the name comes from larger elements "bubbling" to the top. https://en.wikipedia.org/wiki/Bubble_sort (checked 2026-12-15).
201 words. Predict: frame 19, tag sorted-yet. Chapters: The problem, Pass one, Faster, Bubbling up.
World: `scenes/desk.js` copied unchanged from the Sorting lesson film; `scenes/srt.js` is the shared rig of the three simple-sort shorts (identical copy in each folder); s01-s04 and s06 are the same files in all three, keyed off data.js `algo`.
