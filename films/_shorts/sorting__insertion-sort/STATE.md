# sorting/insertion-sort (short) · Stage track "Insertion sort" (track id insertion, tracer sorting/insertion-sort)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:47, 107.1 s, no cue/camera warnings or notes, lint 0), review rounds ✔ (snapshots r1-r4, boards board, board2, board3), draft render (re-rendered after the last visual fix) + motion check PASS, board/phone/gray ✔. Draft: `../sorting__insertion-sort.stand-in/out/draft.mp4`.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/sorting__insertion-sort-prompt.md`; inbox `inbox-gemini/sorting__insertion-sort/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 A hand of six (ch. The problem) | s01a, Tara s01b | 0 | Tara deals six cards onto her desk (5 2 4 6 1 3) as they are named; 'One card at a time' | 16 s |
| s02 Pick up, slide, drop | s02a | 0 | cards straighten into the row (0-5); the teal 'sorted hand' frame closes round the 5; Tara → i, Arjun → j; rule card cycles the Stage's 5 rules; counter comparisons / slides | 22 s |
| s03 The first keys (ch.) | s03a | 1-9 | 2 lifts as the amber key; 5 rings coral and slides right; 2 drops in; 4 lifts, 5 slides, 2 not bigger, 4 drops into the gap | 14 s |
| s04 Place or slide? (ch.) | s04a, s04b (gap 2.5), s04c | 10-31 | 6 lifts; predict on frame 11 (shift-or-place), answer "Place the key here"; ▸▸ step N of 32: key 1 slides past 6 5 4 2 to the front, key 3 past 6 5 4 to index 2 | 29 s |
| s05 The sorted hand (ch.) — SIGNATURE | s05a, Arjun s05b | 32 | camera tracks along the desk; the sorted hand replays, the teal frame stretching 1 → 6 cards (each card flashing as it joins, 'sorted hand · k of 6'); row turns green [1..6]; comparisons 12 · slides 9; O(n²) · O(1) | 17 s |
| s06 Your turn | s06a | 32 | late light, end card, Stage · Insertion sort | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); comparisons (12) and slides (9) counted from the frames; the replayed hand sizes are the trace's window at each place frame.
**Cost source:** the lesson's own words: `content/topics/sorting.json` template.notes, the insertion-sort note ("O(n²) on average and in the worst case … O(1) extra space"; asserted in make_data.py). The template's own time/space are merge sort's (its tracer is merge-sort), so they were not used.
218 words. Predict: frame 11, tag shift-or-place. Chapters: The problem, The first keys, Place or slide?, The sorted hand.
World: `scenes/desk.js` copied unchanged from the Sorting lesson film; `scenes/srt.js` shared rig (identical copy in each simple-sort short).
Known: stand-in is 107.1 s, close to the 108 s cap; key 1's and key 3's fast-forward frames sit about 0.3-0.45 s apart (cued on the card names). The key card at slot 5 (frames 23-24, fast-forward) brushes the counter's lower-left corner.
