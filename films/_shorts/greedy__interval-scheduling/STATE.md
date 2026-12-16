# greedy/interval-scheduling

Status: storyboard, scenes, stand-in build (no cue/camera warnings or notes), lint 0, three snapshot review rounds, draft render + motion_check, board reviewed after the last visual fix. Waiting for Gemini voice.
Stand-in length: 105.9 s (1:46); 215 words; 10 clips. Stage track: `intervals` "Meetings: earliest end first" (preset "LeetCode 435 example": 1–2, 2–3, 3–4, 1–3; trace 12 frames).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/greedy__interval-scheduling-prompt.md`; inbox `inbox-gemini/greedy__interval-scheduling/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 One hall, four requests (ch. The problem) | s01a, Tara s01b | 0 | Morning at the hill fort: the day lane 1 to 4 before the meeting hall, the four request stones hanging over it in the given order; Tara walks up; "one hall · one meeting at a time". | 18.0 s |
| s02 Earliest end first | s02a | 0 | The Stage's "intervals" row rises on paper tiles; one growing rules card in the Stage's words (sort; the question with its Yes / No answers under it); "last end −∞ · removed 0" card. | 14.5 s |
| s03 Sort, then keep (ch. Watch it run) | s03a, s03b | 0-6 | Full pace: the row as given; sorted by end (tiles and stones slide); last end −∞; 1–2 kept, its stone drops into the lane with a dust ring, last end 2; 2–3 (2 ≥ 2) kept, touching, last end 3. | 25.9 s |
| s04 Your call (ch. Predict) | s04a, s04b | 7-10 | Predict on frame 7 ("1–3 starts at 1, last end 3: keep or drop?"), held 2.5 s with the stone coral over the lane; answer "Drop it · 1 < 3: overlap" (it lifts red, removed 1); 3–4 (3 ≥ 3) kept. | 22.0 s |
| s05 Three meetings (ch. The answer) — SIGNATURE | s05a, Arjun s05b | 11 | A low dolly along the day lane at stone height: the three kept meetings end to end in green; the amber last-end post rides from 1 to 4 and each seam (2, 3) flashes amber, "touching"; the dropped 1–3 hangs grey above. Then "removed 1 · kept 3 of 4", cost card, Arjun's line. | 16.4 s |
| s06 Your turn | s06a | 11 | End card over the lane: Stage · Meetings: earliest end first. | 9.1 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js).
Cost: lesson template (`content/topics/greedy.json` template, tracer greedy/interval-scheduling): O(n log n) time, "O(1) beyond the sort" space (the card shows O(1)).
Known: the front tile row and the lane behind show the same intervals twice (row = the Stage's array, lane = time); this follows the lesson film's s06. Fixed 2026-12-16: cameras in s01, s03 and s04 re-aimed so no stone label sits under a card. Still open: tick pills touch the tile tops (no text covered).
Review fix 2026-12-16: the s02/label fixes above; rebuilt (no cue/camera warnings), lint 0 errors, fresh draft, motion_check PASS, new board reviewed. Narration unchanged.
