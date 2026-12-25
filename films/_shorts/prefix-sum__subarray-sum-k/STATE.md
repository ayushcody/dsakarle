# prefix-sum/subarray-sum-k (short) · Stage track "Subarrays that sum to k" (tracer prefix-sum/subarray-sum-k)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:46, 105.7 s, 213 words, no cue/camera warnings or notes, lint 0), review rounds ✔ (3 snapshot rounds `../prefix-sum__subarray-sum-k.stand-in/keyframes/r1`-`r3`), draft render + motion check PASS (3171 frames), board/phone/gray ✔ (`keyframes/board`).
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/prefix-sum__subarray-sum-k-prompt.md`; inbox `inbox-gemini/prefix-sum__subarray-sum-k/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Add up to three (ch. The problem) | s01a, Tara s01b | 0 | the road home; slabs 2 -3 4 1 -2 3 pulse as named; Tara (lantern), Arjun; coral 'sum = 3 ?' frame tries 0..2 then 2..4; on Tara's line the negatives flash coral | 16 s |
| s02 A running sum | s02a | 0 | camera rises; nums row; Tara's ground pill 'Tara · running 0'; the seen map docks top right with 0 → 1; the Stage's rules add / check / store stack on the rule card | 18 s |
| s03 First match (ch. Walk) | s03a, s03b | 1-9 | full pace: Tara steps to each number, running 2, -1, 3; need line '✗ not seen'; stores turn yellow in the map; at index 2 need 0 found (green), stretch 0..2 framed green, count 1 | 19 s |
| s04 Seen twice (ch. Fast-forward) | s04a, s04b, s04c (gap 2.5) | 10-17 | ▸▸ step N of 19: running 4 (miss), running 2 (need -1 seen, count 2, stretch 2..4); predict on frame 16 (seen-it: 'Running sum 5, k = 3: is 2 in the map?' Yes/No) held; answer Yes, 2 → 2 green, stretches 5..5 and 1..5, count 4 | 25 s |
| s05 Four stretches (ch.) — SIGNATURE | s05a, Arjun s05b | 18-19 | store 5, done; camera swings down to road level and the four stretches rise as stacked green arches (0..2, 2..4, 5..5, 1..5) labelled in their glass; 'count = 4'; cost card | 18 s |
| s06 Your turn | s06a | 19 | end card over the road, Stage · Subarrays that sum to k | 10 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). WHICH stretches (the trace only counts them) come from `code/examples.py` → `code/examples.json`, a brute force over the same preset that asserts it finds exactly the trace's result (4).
**Cost source:** the Prefix Sum lesson template runs range-sum, not this tracer, so time "O(n) on average" and space "O(n)" come from the lesson's own examples entry "Subarray Sum Equals K" (tracer prefix-sum/subarray-sum-k) in content/topics/prefix-sum.json (asserted in make_data.py).
Known: stand-in length 105.7 s, close to the 108 s cap; the real voice must stay near 155 wpm. s04a's fast-forward runs at the voice's pace for frames 13-15 (cued on the spoken words), not exactly 0.6 s a frame.
