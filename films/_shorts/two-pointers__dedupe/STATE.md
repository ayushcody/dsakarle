# two-pointers/dedupe (short) · Stage track "Same direction" (track id same-direction, tracer dedupe)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:44, 104.2 s, no cue/camera warnings or notes, lint 0), review rounds ✔ (2 snapshot rounds), draft render + motion check PASS (3127 frames), board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/two-pointers__dedupe-prompt.md`; inbox `inbox-gemini/two-pointers__dedupe/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Each number once (ch. The problem) | s01a, Tara s01b | 0 | Arjun's number tokens on the stall counter 0 0 1 1 1 2 2 3 3 4, each hops as named; the repeats ring coral; 'Each number once, in the same tray' | 19 s |
| s02 Slow and fast | s02a | 0 | indexes 0-9; Tara → slow on 0, Arjun → fast; coral frame on the kept prefix; rule card cycles the Stage's 4 rules; counter slow/fast/unique | 18 s |
| s03 First keep (ch.) | s03a | 1-5 | fast reads 0: '0 = 0', skip (sinks grey); fast reads 1: '1 ≠ 0'; slow → 1, the 1 copied there (yellow flash), frame grows | 15 s |
| s04 Write or skip? (ch.) | s04a, s04b (gap 2.5) | 6-12 | ▸▸ step N of 23: two skips; predict on frame 10 'slow is on 1, fast just read 2. Write it or skip it?', answer 'Write it'; 2 copied to index 2 | 22 s |
| s05 Five keepers (ch.) — SIGNATURE | s05a, Arjun s05b | 13-23 | ▸▸ to the end (3 and 4 written), then the camera glides low along the tray from the left while 0 1 2 3 4 rise in a found-green wave under the green '5 unique' frame, tail sinks grey; 'return 5 · 0 1 2 3 4'; O(n) time · O(1) space | 21 s |
| s06 Your turn | s06a | 23 | golden hour, end card, Stage · Same direction | 9 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). **Cost source:** the lesson template runs the converging tracer (pair-sum), not dedupe, so time/space come from the template's own note on the same-direction shape (content/topics/two-pointers.json `template.notes`: "Both only move forward, so that is O(n) time and O(1) space too"), parsed by make_data.py.
214 words. Fast-forward in s05 runs ~0.48 s per frame (narration is short there). Known: the wooden tray under the tokens barely reads against the counter top.
