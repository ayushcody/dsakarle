# Two Pointers: "The Gift Card" (cinematic lesson film)

## Status
- Script, storyboard (31 beats, 1,094 words, every beat has a `delivery` line), examples, facts: done.
- All 10 scenes built with cues; stand-in build: 10 scenes, 31 clips, 479.8 s (about 8:00), 0 cue warnings, lint 0 errors.
- Review: snapshot rounds in both themes (board, phone 640x360, grayscale) plus board.py rounds on the stand-in draft
  renders in `keyframes/` (see below).
- **Waiting for voice.** No TTS was run. Finals are not rendered and nothing is published.

## Storyboard
| Scene | Title | Beats | What you see |
|---|---|---|---|
| s01 | The gift card | s01a, s01b (Tara), s01c | Market stall, seven wrapped gifts $1-$15, the $18 gift card; 21 pair arcs, counter 21 then 4,950 for 100 prices; title |
| s02 | What you need first | s02a, s02b | Index pills 0-6 under the gifts, the sorted slope (cheapest to priciest); Index + Sorted tool cards drop into the satchel |
| s03 | Both ends of the shelf | s03a (Arjun), s03b, s03c (Tara), s03d, s03e | Tara cheap end, Arjun pricey end; 1 + 15 = 16 too small; $1's six pairs fall away; the rule card |
| s04 | Name it: two pointers | s04a, s04b | Gifts morph into `nums` 1 2 4 6 8 10 15, left/right markers, converging span, "move the one that helps" |
| s05 | Watch it run | s05a-e (s05d Tara) | The converging trace: 16, 17, 19 (predict pause), 14, 16, 18; looks counter 6; indexes 4,5 -> answer [5, 6] |
| s06 | Every pair, or one walk? (SIGNATURE) | s06a-c | 21-cell pair grid: slow scan reaches 8+10 on check 19; the walk tips row, row, column, row, row; 4,950 vs at most 99; O(n²) vs O(n) |
| s07 | The other tracks | s07a, s07b | Same direction (dedupe to 5) and container with most water (49) |
| s08 | Three traps | s08a (Arjun), s08b-d | Moving both pointers misses 8+10; unsorted shelf drops the 10; `left <= right` uses the 15 twice for 30 |
| s09 | Spot it | s09a, s09b | Reach for it: Two Sum II, Valid Palindrome, Container With Most Water; not this: unsorted (hash map), stretch (sliding window) |
| s10 | Two gifts, one walk | s10a-c | Recap of three lines, self-test [1,3,5,8] target 10 (sum 9, left moves to 3), end card "Your turn" |

## Files
- `storyboard.json`, `code/examples.py` -> `code/examples.json` -> `scenes/data.js`
- `scenes/market.js` (film-only world: stall, gifts, number row, markers, pair grid, cards), `scenes/s01.js`-`s10.js` + cues
- `verified_facts.md`, `sources.md`
- Stand-in: `../stand-in/` (silent 155 wpm clips; drafts in `../stand-in/out/`). Never publish from it.
- Voice sheet for the user: `films/_review/voice-scripts/two-pointers.md`; inbox: `films/_review/voice-scripts/inbox/two-pointers/`

## Beats waiting for voice (all 31)
s01a, s01b (Tara), s01c, s02a, s02b, s03a (Arjun), s03b, s03c (Tara), s03d, s03e, s04a, s04b, s05a, s05b, s05c,
s05d (Tara), s05e, s06a, s06b, s06c, s07a, s07b, s08a (Arjun), s08b, s08c, s08d, s09a, s09b, s10a, s10b, s10c.
Narrator voice Charon; Tara and Arjun use their template voices.

## Finishing commands (in order, from the repo root)
```bash
# 1. clean + check the user's WAVs from films/_review/voice-scripts/inbox/two-pointers/
python3 films/_kit3d/import_voice.py films/_lessons/two-pointers/3d
# 2. transcribe and read every diff (numbers like fifteen/fifty, "eighteen")
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/two-pointers/3d
# 3. only for clips flagged above 170 wpm
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/two-pointers/3d/video <beat_id>
# 4. build the real film (must show 0 CUE WARNINGS, lint 0 errors)
node films/_kit3d/build.mjs films/_lessons/two-pointers/3d
(cd films/_lessons/two-pointers/3d/video && npx hyperframes lint)
# 5. final renders, through the shared lock
cd films/_lessons/two-pointers/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd -
# 6. QA (RESULT PASS for both), then board.py on the finals in both themes
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/two-pointers/3d out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/two-pointers/3d out/dark.mp4
# 7. publish (local site)
node films/_kit3d/publish.mjs films/_lessons/two-pointers/3d two-pointers --track converging
# 8. validate
npm run validate
```
If real clip timing shifts a cue, `build.mjs` prints a CUE WARNING; fix it in `scenes/sNN.cues.json` (numbers 20 and over need a digit alternative).

## Known issues / notes
- `placeholder_voice.py` deletes `stand-in/` (including `out/` and `video/`), so never rerun it while a stand-in render is queued.
- Kit: `card()` in the dark theme turns a string `color` into NaN (big black blocks under bloom); this film always passes `new THREE.Color(...)`.
- Stand-in length is 8:00, the top of the 6-8 min range; real voice at about 150 wpm should land close to that.
- Question for the user: where the trapping-rain-water deep dive sits on the site relative to this lesson.

## Review state
- Snapshot rounds (puppeteer frames of the stand-in film): 2 rounds, both themes, board + phone + gray; fixes applied.
- board.py on the dark stand-in draft: `keyframes/r1-dark/` (board, phone, gray): clean.
- Light stand-in draft is queued on the render-films lock (`../stand-in/out/draft-light.mp4`). When it lands:
  `python3 films/_kit3d/board.py films/_lessons/two-pointers/stand-in/out/draft-light.mp4 films/_lessons/two-pointers/3d/keyframes/r1-light 3 21 39 47 62 90 112 121 133 150 158 172 186 205 227 250 266 282 300 318 340 356 372 392 405 432 462 476`
- r2: dark nums tiles now use a warm stone face (scenes/market.js `LIVE`, dark theme only). Light and dark drafts re-queued
  (`../stand-in/out/draft-light.mp4`, `draft-dark.mp4`). When they land, run board.py with the times above into
  `keyframes/r2-light` and `keyframes/r2-dark`.
