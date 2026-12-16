# hash-maps/two-sum (short) · Stage track "Two Sum" (tracer two-sum)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:40, 99.7 s, no cue/camera warnings or notes, lint 0), review rounds ✔ (4 snapshot rounds), draft render + motion check PASS (2992 frames), board/phone ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/hash-maps__two-sum-prompt.md`; inbox `inbox-gemini/hash-maps__two-sum/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Add up to nine (ch. The problem) | s01a, Tara s01b | 0 | the library's bookmark sale: price tiles 8 3 2 4 6 rise as they are named; 'two prices that add up to 9' | 15 s |
| s02 A seen map | s02a | 0 | the seen bookcase (number → index, buckets 0-4) beside the row; Arjun takes i; Stage rules (init / need / check / found / store) on the rule card | 18 s |
| s03 Walk (ch.) | s03a | 1-6 | at 8: need 9 − 8 = 1, not seen, 8:0 stored; at 3: need 6, 3:1 stored; 'i · nums[i] · need' line | 15 s |
| s04 Is it seen? (ch.) | s04a, s04b, s04c (gap 2.5) | 7-14 | ▸▸ step N of 16: 2:2 and 4:3 stored; predict on frame 13 'Need 9 − 6 = 3. Is 3 in the map?' Yes/No, answer Yes with the trace's why | 21 s |
| s05 The pair (ch.) — SIGNATURE | s05a, Arjun s05b | 15-16 | '3 + 6 = 9 · pair [1, 4]'; camera glides low along the row while a wave of hops runs 8 → 3 → 2 → 4 → 6 (looked-at prices stay grey); only the pair and seen tile 3:1 are green; cost card | 22 s |
| s06 Your turn | s06a | 16 | dusk in the library, end card, Stage · Two Sum | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js); time "O(n) total, O(1) per lookup on average" and space "O(n)" from the Hash Maps lesson template (template tracer = two-sum, asserted).
201 words. Known: no top-right counter in this short: the seen bookcase fills the top right, so 'need' rides on the bottom line with i and nums[i].

Review fixes 2026-12-16: s05's sweep is now a wave of hops in each price's own role (looked-at = grey); only 3 and 6 are ever found-green. Tara's pill stays in frame and is hidden during the glide. Narration unchanged. 99.7 s, lint 0, motion check PASS, board `keyframes/final`. Known: the cost card hides bucket label 0 for a moment as the s05 camera pulls back; the s04 predict card also hides it.
