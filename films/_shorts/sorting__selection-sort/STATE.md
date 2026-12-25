# sorting/selection-sort (short) · Stage track "Selection sort" (track id selection, tracer sorting/selection-sort)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:41, 100.7 s, no cue/camera warnings or notes, lint 0), review rounds ✔ (snapshots r1-r2, boards board and board2), draft render (re-rendered after the last visual fix) + motion check PASS, board/phone/gray ✔. Draft: `../sorting__selection-sort.stand-in/out/draft.mp4`.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/sorting__selection-sort-prompt.md`; inbox `inbox-gemini/sorting__selection-sort/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Heavy files (ch. The problem) | s01a, Tara s01b | 0 | five files on Tara's desk (29 10 14 37 13) hop as named; 'Every swap is hard work' | 19 s |
| s02 Find, then swap | s02a | 0 | files straighten into the row (0-4); Tara → i, Arjun → j; rule card cycles the Stage's 4 rules; counter comparisons / swaps | 17 s |
| s03 Slot zero (ch.) | s03a | 1-7 | amber 'lowest' flag starts on 29, jumps to 10; 14, 37, 13 ring coral and lose; one swap: 10 and 29 trade in an arc; slot 0 green | 13 s |
| s04 Faster (ch.) | s04a, s04b, s04c (gap 2.5) | 8-22 | ▸▸ step N of 23; slot one; predict on frame 12 (new-min: "Is 13 a new minimum?"), answer "New minimum"; one swap puts 13 in slot 1; slots 2-3 fast-forwarded (slot 2 needs no swap) | 24 s |
| s05 One swap per pass (ch.) — SIGNATURE | s05a, Arjun s05b | 23 | camera cranes up; every swap of the run drawn as a coral arc over the row, one per pass (pass 1, 2, 4) and 'pass 3 · no swap'; counter comparisons 10 · swaps 3; sorted [10, 13, 14, 29, 37]; O(n²) · O(1) | 19 s |
| s06 Your turn | s06a | 23 | late light, end card, Stage · Selection sort | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); comparisons (scan frames) = 10 and swaps (swap frames that moved two cells) = 3 are counted from the frames; the arcs come from `swapList`.
**Cost source:** NOT in the lesson (the Sorting template runs merge-sort; its notes don't cover selection sort). Standard costs, web-checked: Wikipedia "Selection sort" infobox (O(n²) comparisons in every case, O(n) swaps, O(1) auxiliary space; n−1 swaps in total, one per pass). https://en.wikipedia.org/wiki/Selection_sort (checked 2026-12-15).
199 words. Predict: frame 12, tag new-min. Chapters: The problem, Slot zero, Faster, One swap per pass.
World: `scenes/desk.js` copied unchanged from the Sorting lesson film; `scenes/srt.js` shared rig (identical copy in each simple-sort short).
Draft re-rendered 2026-12-16 from the current sources (100.7 s, lint 0, motion_check PASS).
Known: in s05 the "pass 2" pill touches the cost card's edge (no text hidden). s04c fast-forwards frames 15-22 at 0.45 s each after "Slots two and three go the same way", partly past the end of the spoken line (held by `_extra`).
