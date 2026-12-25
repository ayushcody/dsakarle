# Gate 1: pilot storyboards (sliding window)

Lengths are estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s air per beat, +5 s per predict hold). Both films PASS the checker.
Frame ranges are tracer frames of `sliding-window/max-sum-k` (15 frames, 0–14; the answer frame is 14). "—" means a page beat with no tracer frames.

| Film | The idea (one line) | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| sliding-window/max-sum-k (short) | Update the two edges, not the whole sum: one add, one drop per slide. | The problem [0] · Fill the first window [1–4] · Slide [5–13] · The best one [14] | 1:56 (115.5 s) | frame 4, `expand-or-shrink`: "The window holds 3 of 3 numbers. What happens next?" (Expand only / Expand, then shrink from the left) |
| sliding-window (lesson) | Never recompute the window: add what entered, subtract what left, so the pass is O(n), not O(n·k). | The question [—] · The picture [— (lesson shape scene)] · Watch it run [fixed 0–14] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—] | 4:29 (268.8 s) | frame 4 of `fixed`, `expand-or-shrink`: "The window holds 3 of 3 numbers. What happens next?" (Expand only / Expand, then shrink from the left) |

## sliding-window/max-sum-k (short)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 27.2 | Here are six numbers: 2, 1, 5, 1, 3, 2. |
| s02a | Fill the first window | 1–4 (predict at 4) | 27.2 | Right adds 2, then 1, so 2 plus 1 is 3. |
| s03a | Slide | 5–7 | 19.9 | It does both. |
| s03b | Slide | 8–13 | 17.9 | Keep sliding. |
| s04a | The best one | 14–14 | 23.3 | Done. The best window is 5, 1, 3, and it sums to 9. |

## sliding-window (lesson film)

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 23.3 | A delivery app logs its orders hour by hour. |
| s01b | The question | — | 17.1 | Here's the idea. Don't rebuild the stretch. Move it. |
| s01c | The question | — | 20.6 | This idea isn't only for puzzles. |
| s02a | The picture | — | 23.3 | Picture yourself at a train window. |
| s02b | The picture | — (still: lesson shape scene) | 19.1 | Now lay that frame over an array: 2, 1, 5, 1, 3, 2. |
| s03a | Watch it run | fixed 0–4 (predict at 4) | 28.7 | Let's run it with k equals 3. |
| s03b | Watch it run | fixed 5–13 | 29.5 | It does both. |
| s03c | Watch it run | fixed 14–14 | 19.1 | The best window is 5, 1, 3, summing to 9. |
| s04a | Recognise it | — | 20.6 | When do you reach for a window? |
| s05a | Traps | — | 21.8 | Watch for negative numbers. |
| s06a | Cost | — | 22.6 | What does it cost? |
| s07a | Your turn | — | 23.0 | Let's recap. |
