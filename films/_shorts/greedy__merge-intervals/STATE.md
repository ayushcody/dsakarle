# greedy/merge-intervals

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check, board reviewed after the last visual fix. Waiting for Gemini voice.
Stand-in length: 104.8 s (1:45); 212 words; 10 clips. Stage track: `merge` "Merge intervals: sort, then sweep" (preset "Overlaps and gaps": 8–10, 1–3, 2–6, 17–20, 15–18; trace 12 frames).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/greedy__merge-intervals-prompt.md`; inbox `inbox-gemini/greedy__merge-intervals/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 The guards' rota (ch. The problem) | s01a, Tara s01b | 0 | Evening at the fort, torches lit: the day lane 0 to 20 before the hall, the five watch stones hanging over it in the given order; Tara walks up; "five watches · as few blocks as possible". | 16.4 s |
| s02 Sort, then sweep | s02a | 0 | The Stage's "intervals" row rises on paper tiles; one growing rules card in the Stage's words (sort; the question with its Yes / No answers under it); last-end card at the left, clear of the 15–18 and 17–20 stones. | 14.9 s |
| s03 Stretch (ch. Watch it run) | s03a, s03b | 0-4 | Full pace: sorted by start (tiles and stones slide); 1–3 drops into the lane as the first block (last end 3); 2–6 (2 ≤ 3) and the block stretches to 1–6. Rule card, last end / merged card. | 18.9 s |
| s04 Your call (ch. Predict) | s04a, s04b | 5-10 | Predict on frame 5 ("8–10 starts at 8, last end 6: merge or new?"), held 2.5 s; answer "Start a new one · 8 > 6: a gap" (it drops in alone); 15–18 new; 17–20 stretches it to 15–20. | 25.9 s |
| s05 Three blocks (ch. The answer) — SIGNATURE | s05a, Arjun s05b | 11 | The camera cranes up to look down on the lane; the sorted watches lie in rota rows in front of it; an amber sweep line runs 0 → 20 and each watch slides into the lane as the sweep reaches its start; overlapping ones fuse into one green block once the sweep passes their end (1–6, 15–20), 8–10 settles alone; the gaps 6–8 and 10–15 are named. Then "5 → 3 · 1–6 · 8–10 · 15–20", cost card, Arjun's line. | 19.1 s |
| s06 Your turn | s06a | 11 | End card over the three blocks: Stage · Merge intervals: sort, then sweep. | 9.5 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: O(n log n) time from the greedy lesson's note on its sort-then-sweep template ("Sorting costs O(n log n) and the sweep is a single O(n) pass, so the sort dominates"); O(n) space for the merged list (not stated in the lesson; the standard LeetCode 56 bound). Neither the template nor a worked example runs this tracer.
Known: in s05 Tara steps back to the left edge (partly out of frame) after the overhead shot; the gap tags only show during the overhead shot. Light-theme evening mood is held just below the kit's storm threshold (moodOf k ≤ 0.85). Still open: from s03 on the tick pills touch the tile tops (no text covered); late in s04 the wide last-end card covers part of a faded, already-merged stone (no label).
Review fix 2026-12-16: the s02/label fixes above; rebuilt (no cue/camera warnings), lint 0 errors, fresh draft, motion_check PASS, new board reviewed. Narration unchanged.
