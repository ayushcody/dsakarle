# Arrays cinematic lesson film ("The Locker Corridor"): state

**Status (Dec 2026): scenes finished up to the voice step; draft renders still queued on the render lock.** Script polished, all 11 scenes and cues built, two review rounds done
in both themes on the stand-in voice (`../stand-in/`, silent clips at 155 wpm, 7:49, 0 CUE WARNINGS, lint 0 errors).
No TTS is run in this mode: the user records the remaining clips. Finals are NOT rendered, nothing is published, and
`audio/` holds only the 5 original Gemini clips.

**Draft renders:** dark only, `../stand-in/out/draft-dark.mp4` (the coordinator cancelled the light draft to clear the queue; light was reviewed from `hyperframes snapshot` stills of the stand-in).
**Boards:** light stills (snapshot contact sheets) in `keyframes/light-stills/`. Dark board pending: when `../stand-in/out/draft-dark.mp4` lands, run `python3 films/_kit3d/board.py films/_lessons/arrays/stand-in/out/draft-dark.mp4 films/_lessons/arrays/3d/keyframes/r2-dark 5 16.3 21.2 45 62.5 65 88 100.7 116.5 135 177 199 206 240 262 290 315 325 340 365 380 395 415 440 458 466`.

## Voice
- Recorded (keep as they are): s01a, s01b (Tara), s01c, s02a, s03a. **s03a reads at ~180 wpm: slow it with slow_clip.py.**
- **Waiting for voice (20 beats), each with a `delivery` note in storyboard.json:** s03b, s03c (Tara), s03d, s04a, s05a,
  s05b, s05c, s06a (Arjun), s06b, s06c (Tara), s06d, s07a, s07b, s08a, s09a, s10a, s11a, s11b (Tara), s11c, s11d.
- Drop the WAVs (named by beat id) into `films/_review/voice-scripts/inbox/arrays/`.

## Finishing commands, in order (run from the repo root)
```bash
# 1. clean + check the recorded clips (same rules as make_audio: decode, trim, fades, two-pass loudnorm, edge gate)
python3 films/_kit3d/import_voice.py films/_lessons/arrays/3d
# 2. word timings + transcript diffs (read every diff; fix misreads by re-recording)
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/arrays/3d
# 3. slow any clip words.py flags above 170 wpm (s03a is already known to be ~180)
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/arrays/3d s03a 0.88
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/arrays/3d     # re-time after slowing
# 4. build the real film (must print no CUE WARNINGS) and lint (0 errors)
node films/_kit3d/build.mjs films/_lessons/arrays/3d && (cd films/_lessons/arrays/3d/video && npx hyperframes lint)
# 5. final renders, through the shared lock
cd films/_lessons/arrays/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd ../../../../..
# 6. QA (both must print RESULT PASS), then boards of the finals
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/arrays/3d out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/arrays/3d out/dark.mp4
python3 films/_kit3d/board.py films/_lessons/arrays/3d/out/light.mp4 films/_lessons/arrays/3d/keyframes/final-light
python3 films/_kit3d/board.py films/_lessons/arrays/3d/out/dark.mp4 films/_lessons/arrays/3d/keyframes/final-dark
# 7. publish to the local site, then validate
node films/_kit3d/publish.mjs films/_lessons/arrays/3d arrays --track access
npm run validate
```
If a recorded clip is much longer or shorter than its stand-in, nothing needs re-editing: cues are matched to words, so the
build re-times every scene. Check that build prints no CUE WARNINGS (a reworded line can miss a cue phrase; add an
alternative phrase in that scene's `sNN.cues.json`).

## Storyboard (Gate 1, self-reviewed)
| # | Scene | Beat type | What happens | Speaker |
|---|---|---|---|---|
| s01 | Locker 7,342 | cold open | The school's new corridor of 10,000 lockers; Tara's slip "Locker 7,342, before the bell"; the phone hook (song 7,342), unanswered | N, Tara |
| s02 | What memory is | opener (no prereqs) | A street of identical plots with addresses (1000, 1001…); data on plots; a beam lands on 1003 and 1040 in the same time; it needs the address | N |
| s03 | The locker corridor | idea + **signature** | Same-width lockers bolted side by side, 0 at the door; Tara walks 7 widths on a glowing tape; "door + number × width"; click line; camera flies to locker 3, then warps to 7,342 in the same time ("1 jump" both) | N, Tara |
| s04 | Name it: an array | name it | Five lockers become the site picture: nums 7 3 9 4 1, index 0–4, address 1000–1016, the page's three callouts | N |
| s05 | Read index 3 | watch it run (access) | check 0 ≤ 3 ≤ 4 → PREDICT 1003/1012/1016 (held 2.5 s) → 1000 + 3 × 4 = 1012 → holds 4; the phone puzzle answered | N |
| s06 | Insert: everything slides | run (insert) | Arjun brings 8 for index 2; 5/7 slots; from the back 1, 4, 9 slide; 8 written; 3 moved | Arjun, N, Tara |
| s07 | Counting vs jumping | slow vs smart | Arjun counts doors (live count) vs Tara's formula (1 jump); O(n) vs O(1) chart; the price list | N |
| s08 | Delete and search | other tracks | delete index 1 (3 slide), search 4 (4 checks) | N |
| s09 | Three traps | traps | counting from 1; past the end (IndexError / C doesn't check); insert isn't free (100 move; end moves 0) | N |
| s10 | Spot an array | spot it | Remove Element, Move Zeroes, Rotate Array vs linked lists, hash map, prefix sums | N |
| s11 | Recap and your turn | recap + self-test + end | Bell rings at locker 7,342 (golden hour); 3 lines; self-test index 4 → 1016 (held pause); "Your turn ▶ Access track" | N, Tara |

Character lines: 5 (Tara ×4, Arjun ×1), all under 20 words. Mood: morning → day → golden afternoon (dark: evening, lanterns).

## Files
- `storyboard.json` (narration, `delivery` notes), `code/examples.py` → `code/examples.json` → `scenes/data.js`
- `scenes/world.js` (film-only: corridor of up to 10,000 instanced lockers, tape, warp streaks, memory street, array row, follow())
- `scenes/s01.js`–`s11.js` + `*.cues.json`; `verified_facts.md`, `sources.md`
- `../stand-in/` is generated by placeholder_voice.py (it deletes and rewrites that folder, `out/` included). After editing
  only scenes, copy `scenes/*` into `../stand-in/scenes/` and rebuild instead.

## Known issues
- No light draft render (cancelled by the coordinator); the light theme was reviewed from snapshot stills.
- Dark draft board pending (render still queued on the lock at hand-off).
- s07 tracking shot: Arjun's head sits large in the lower frame (over-the-shoulder by design).
- s03a (recorded) is ~180 wpm and needs slow_clip.py.
