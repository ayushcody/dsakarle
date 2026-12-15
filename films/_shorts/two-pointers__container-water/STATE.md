# two-pointers/container-water (short) · Stage track "Container with most water" (track id container, tracer container-water)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:44, 104.0 s, no cue/camera warnings or notes, lint 0), review rounds ✔ (3 snapshot rounds), draft render + motion check PASS (3121 frames), board/phone/gray ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/two-pointers__container-water-prompt.md`; inbox `inbox-gemini/two-pointers__container-water/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 The most water (ch. The problem) | s01a, Tara s01b | 0 | nine boards rise in front of the stall as heights are named (1 8 6 2 5 4 8 3 7); water fills between the ends up to 1; 'Which two hold the most water?' | 18 s |
| s02 Shorter wall times width | s02a | 0 | indexes 0-8; Tara → left on board 0, Arjun → right on board 8; rule card cycles the Stage's rules; counter area / most water | 17 s |
| s03 First containers (ch.) | s03a | 1-4 | 'shorter wall 1 × width 8 = 8', recorded; 1 drops, left → 8; walls 8 and 7, water to 7: 49 | 17 s |
| s04 Which wall moves? (ch.) | s04a, s04b (gap 2.5) | 5-12 | 49 recorded; predict on frame 5 'Left wall is 8, right wall is 7. Which pointer moves?', answer 'Move right ←'; ▸▸ 18, 40: no new best | 20 s |
| s05 Forty-nine (ch.) — SIGNATURE | s05a, Arjun s05b | 13-25 | ▸▸ 16, 15, 4, 6; pointers meet; camera rises and swings to a high three-quarter view while the best container (walls 8 and 7) fills with water to 7 in a found-green outline, '7 × 7 = 49'; 'most water 49 · walls 8 and 7'; O(n) time · O(1) space | 22 s |
| s06 Your turn | s06a | 25 | golden hour, end card, Stage · Container with most water | 10 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js; each measure's area is re-checked as shorter wall × width). **Cost source:** the lesson template runs the converging tracer, not container-water, so time/space come from the lesson's own worked example "Container With Most Water" (content/topics/two-pointers.json `examples`, input/output asserted equal to this preset): O(n) time, O(1) space.
214 words. Fast-forward in s05 is ~0.33 s per frame (three trace frames per spoken area). Known: rainwater is drawn between the current pair on every frame (the container), not only on measure frames.
Known (2): at ~1:12 the kit's 0.2 s scene-cut dip at the s04→s05 cut (intended, same as every film).
