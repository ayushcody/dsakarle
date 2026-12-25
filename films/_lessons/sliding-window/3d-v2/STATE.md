# Sliding Window v2, "The Train Window": state

Format v2 cinematic lesson film (series-plan entry 9). Replaces the flat pilot in `../3d/` (left untouched).

## Status
**Built and reviewed with stand-in (silent) voice; WAITING FOR VOICE.** No voice work was done here: the user records
every clip. Storyboard, `code/examples.py` (asserts every number), `verified_facts.md`, `sources.md`, all 10 scenes with
cues, and the film module `scenes/rail.js` (train, cut-away carriage, rails, scrolling scenery, numbered trees, satchel,
city, platform, HUD helpers) are done. Stand-in build: 0 CUE WARNINGS, lint 0 errors. Draft renders (stand-in timing) in
both themes reviewed with `board.py` over two rounds (see Review below). Finals are NOT rendered and nothing is published.

Stand-in length: about 7.1 min (10 scenes, 24 clips, silent stand-ins at 155 wpm). Real voice will move this; cues re-time everything.

## Storyboard (one screen)
| # | Scene | Beat type | What happens | Beats (speaker) |
|---|---|---|---|---|
| s01 | The busiest three hours | cold open | Dawn: the train runs through the valley; push in, the near wall dissolves to Tara and Arjun; Auntie's 24 hours on a two-row phone strip; brackets sweep 0-2, 1-3, 2-4; 22 × 3 = 66; hours 3-5 and 4-6 share two; title | s01a, s01b (Tara), s01c |
| s02 | What you need first | prereqs | Locker tiles (hours 0-11, index from 0, "… to hour 23"); two pointers walk towards each other (market stall), then the same way; "Array" and "Two pointers" cards drop into Tara's satchel | s02a |
| s03 | The train window | idea + SIGNATURE | Cut-away carriage; numbered trees (hours 5-14) glide past the coral window; front/back edge; total 35 → 34 → 27 → 24 with +new (indigo, Arjun's side) / −old (teal, Tara's side); click sentence | s03a, s03b (Arjun), s03c |
| s04 | Name it | name | Carriage dissolves; trees sink, tiles rise: nums 2 1 5 1 3 2; the coral rails come down to wrap indexes 1-3; left/right pointers; "the window", "add on the right", "drop on the left" | s04a |
| s05 | Watch it run | run (fixed track) | Trace frames 0-14; window sum / best sum; +v / −v pops; predict pause on frame 4 (held 2.5 s); best 9 on 5 1 3 in green | s05a, s05b, s05c (gap 2.5), s05d |
| s06 | Slow vs smart | slow vs smart | Strip of 24 hours, the window sweeps; columns race 66 vs 45; hours 15-17 = 57; k = 12: 156 vs 36; about n × k vs about 2n → O(n) | s06a, s06b (Tara), s06c |
| s07 | Windows that stretch | other tracks | Variable (2 3 1 2 4 3, ≥ 7 → 4, 3, length 2); no repeats (abcabcbb → abc, 3) | s07a |
| s08 | Three traps | traps | Red then green: shrink at ≥ k (never 3, no best) → > k (9); if → 4, while → 2; −1 4 3 (window 6, never shrinks) → 4 + 3 = 7, use prefix sums | s08a, s08b, s08c |
| s09 | Spot it | spot it | Country station; keywords; three example titles → reach for it; two pointers, prefix sums → not this | s09a |
| s10 | Into the city | recap + self-test + end | Dusk at the city; 3 recap lines + 2 tool cards; self-test 4 7 3 9 12 8 5, window held mid-air; 14 19 24 29 25 → 29 (9 12 8) green; "Your turn" · Stage track Fixed size (k) | s10a, s10b (Tara), s10c, s10d (gap 2.2) |

Signature: the window frame is the actual train window; trees enter at the front edge (+, Arjun) and leave at the back (−, Tara).
Mood arc: dawn → bright day (run) → afternoon (race, traps, station) → dusk in the city. Character lines: 4 (Tara 3, Arjun 1).

## Beats waiting for voice (all 24)
Narrator (Charon): s01a s01c s02a s03a s03c s04a s05a s05b s05c s05d s06a s06c s07a s08a s08b s08c s09a s10a s10c s10d
Tara (Leda): s01b s06b s10b · Arjun (Puck): s03b

Every beat in `storyboard.json` has its `narration` (written for the ear: numbers in words, no bare-label openings, one
breath per sentence) and a `delivery` line (emotion, pace, stress/pause) for recording. Save each clip as
`films/_review/voice-scripts/inbox/sliding-window/<beat>.wav` (or .mp3).

## Finishing (run from the repo root, in this order)
```bash
F=films/_lessons/sliding-window/3d-v2
# 1. import the recorded clips (clean, loudnorm, edge check, transcribe + diff); the inbox path must be passed explicitly
python3 films/_kit3d/import_voice.py $F films/_review/voice-scripts/inbox/sliding-window
# 2. word timings + transcript diffs (words.py runs `npx hyperframes transcribe` with cwd $F/video, so make sure it exists)
mkdir -p $F/video && python3 ~/.claude/skills/learn-video/scripts/words.py $F
# 3. only for beats flagged FAST (> 170 wpm) by import_voice.py; then re-run words.py so cue timings match the slowed clip
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py $F <beat> 0.9
python3 ~/.claude/skills/learn-video/scripts/words.py $F
# 4. build (must print no CUE WARNINGS) and lint (0 errors)
node films/_kit3d/build.mjs $F && (cd $F/video && npx hyperframes lint)
# 5. final renders, through the shared lock
cd $F/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd -
# 6. QA (must print RESULT PASS for both) and final boards
python3 ~/.claude/skills/learn-video/scripts/qa_video.py $F $F/out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py $F $F/out/dark.mp4
python3 films/_kit3d/board.py $F/out/light.mp4 $F/keyframes/final-light
python3 films/_kit3d/board.py $F/out/dark.mp4 $F/keyframes/final-dark
# 7. publish to the local site, then validate
node films/_kit3d/publish.mjs $F sliding-window --track fixed
npm run validate
```
After the real voice lands, delete `../stand-in/` (it is only for review). Check the cue phrases in `scenes/*.cues.json`
against the transcript diffs if a clip is reworded; cue phrases avoid compound numbers on purpose (the transcriber writes
digits).

## Files
- `storyboard.json` (narration + delivery), `code/examples.py` → `code/examples.json`, `scenes/data.js`
- `scenes/rail.js` (film module), `scenes/s01.js`–`s10.js` + `*.cues.json`
- `verified_facts.md`, `sources.md`, `keyframes/` (review boards)
- Stand-in copy: `../stand-in/` (`python3 films/_kit3d/placeholder_voice.py $F`; rerun after every storyboard edit)

## Review log
- Look test (keyframes/look-a … look-g, light + dark): carriage cut-away, characters' facing, pointer stems behind tiles,
  HUD collisions, dark-theme tile tint (stone base + onTint labels), end card on a backdrop panel.
- Round 1, draft renders (stand-in/out/draft-light.mp4, draft-dark.mp4) → `keyframes/board-light-r1/`, `keyframes/board-dark-r1/`
  (board, phone, gray). Fixed: s01 name pills peeking under the phone strip; s05 predict card covering the window-sum card and
  the right pointer (cards drop, pointer shortens during the pause); light-theme window tint too faint in gray (stronger wash);
  s05 left pointer on index 0; s02 "… to hour 23" note on Tara's head.
- Round 2 (draft 7:35, 455.4 s) → `keyframes/board-light-r2/`, `keyframes/board-dark-r2/`: all round-1 fixes confirmed in board,
  phone and gray for both themes; no new collisions. Build: 0 CUE WARNINGS, lint 0 errors.

## Known flaws (minor)
- Light theme's in-window tiles read mainly by the coral frame; the tint is a soft wash.
- s05: during the predict pause the "right" pointer label tucks under the question card.
- s09's third "reach for it" card sits just above the characters' heads.
