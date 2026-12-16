# Prefix Sum cinematic lesson film ("The Odometer"): state

**Status (2026-12-09): ready for voice.** Storyboard, code, facts, all 10 scenes and cues are done and reviewed on a
silent stand-in voice (155 wpm) in light and dark. **No voice work was done** (by request, the user records every clip).
Finals are NOT rendered and NOT published.

- Film length with stand-in timing: **7:56** (10 scenes, 28 beats, 1,091 words). Real Charon at ~155-165 wpm should land 7:30-8:00.
- Stand-in build: `../stand-in/` (made by `films/_kit3d/placeholder_voice.py`): 0 CUE WARNINGS, lint 0 errors.
- Stand-in drafts: round 1 `../stand-in/out/draft-light.mp4`, `draft-dark.mp4`; round 2 `../stand-in/out/prefixsum-light-r2.mp4`, `prefixsum-dark-r2.mp4`.
- Review boards: `keyframes/standin-light-r2/` and `keyframes/standin-dark-r2/` (board.jpg, phone.jpg, gray.jpg); round 1 in `*-r1/`.

## Storyboard (10 scenes, 28 beats)
| # | Scene | Beat (reference arc) | What happens | Cast line |
|---|---|---|---|---|
| s01 | Day three to day twenty | cold open | Morning on the road to the market; Tara's rolling step counter; 20 day slabs (steps in thousands); coral bracket days 3-20, "additions" counts to 18; days 5-12 light again (amber "again!"), 26; "× thousands of questions"; title Prefix Sum | Arjun: "How many steps did you walk from day three to day twenty?" |
| s02 | What you need first | tools | Six slabs as an array, indexes 0-5, "day 1 → index 0", Array card into the satchel; a rain shower callback (TRW lantern), Tara walks the row, lantern plate = running total 6, 13, 18, 26, 35, 41; Running total card into the satchel | |
| s03 | The odometer | idea + **signature** | Village bus under its rolling odometer 48,213 → 48,240 = 27 km; Tara asks; the road unrolls like a carpet under a giant odometer; reading cards drop at the end of day 2 (13,000) and day 20 (142,000); two amber bars, the part before day 3 dims ("cancels"), days 3-20 glow green; 142,000 − 13,000 = 129,000; click sentence docks | Tara: "Wait... my step counter never resets either. Can I read it like an odometer?" |
| s04 | Name it: the prefix array | name it | nums 3 −1 4 1 5 9; prefix row (7 dark odometer windows, offset half a cell, posts to the boundaries), leading zero, prefix[i] = sum of the first i numbers (i = 3 framed); l, r, coral window, "range query l..r: both ends count" | |
| s05 | Watch it run | run (range-sum trace) | Build 0, 3, 2, 6, 7, 12, 21 with i and the step sums; **predict pause** on trace frame 6 (three options, 2.5 s gap); sum(2..4) = 12 − 2 = 10; sum(0..1) = 2 − 0 = 2 (leading zero); sum(3..5) = 21 − 6 = 15; "3 questions, 3 subtractions" | |
| s06 | Re-add or subtract? | slow vs smart | Arjun's column climbs to 18,000; Tara's 365 + 1,000 = 1,365; build O(n) · each question O(1); n + q not n × q | |
| s07 | Stretches that sum to k | other track | 2 −3 4 1 −2 3, k = 3; Tara's lantern = running sum; "seen" card; need = running − 3; 0..2 found via the starting zero; four stretches; "Stage track: Subarrays that sum to k" | |
| s08 | Three traps | traps (golden afternoon) | prefix[4] − prefix[2] = 5 ✗ (the 5 is missing) → prefix[5] − prefix[2] = 10 ✓; the zero lifts out, "?" / "if l == 0 …" ✗ → back in, 2 − 0 = 2 ✓; a 32-bit odometer wraps to −2,147,483,648, 1,000,000 × 10,000 = 10,000,000,000, fix 64-bit long / long long | Arjun: "And if the stretch starts at index zero? There's no cell before it." |
| s09 | Spot it | spot it | Market gate board: reach for it (Range Sum Query - Immutable, Subarray Sum Equals K, Find Pivot Index); not this (array changes → stale, max of a stretch → can't subtract, one window once → sliding window) | |
| s10 | Your turn | recap + self-test + end card | Dusk at the market, lanterns; 3 recap lines, tool cards rise from the satchel; self-test prefix [0, 4, 6, 13, 14], sum(1..2)? held 2.2 s, prefix[3] − prefix[1] = 13 − 4 = 9; "Step through it yourself ▶ Range sum queries" | Tara: "Let me try! Prefix is zero, four, six, thirteen, fourteen. What's the sum from index one to two?" |

Self-review against `cinematic-lesson-film.md`: every arc beat present (beat 7 "other tracks" = s07); 4 character lines, all
questions, all under 20 words, none states a definition; one predict pause on the trace's predict frame (range-sum frame 6);
mood morning → day → golden afternoon → dusk; transitions: the kit's dip only; signature in s03. Every beat has a
"delivery" line (emotion, pace, stress/pauses). Risky numbers are spelled out in the narration.

## Waiting for voice (all 28 beats)
Record into `films/_review/voice-scripts/inbox/prefix-sum/<beat>.wav`: Charon (narrator) for every beat except
**s01b, s08b** (Arjun, Puck) and **s03b, s10b** (Tara, Leda). Use the beat's `narration` as the text and its `delivery`
line as the style note.
s01a s01b s01c · s02a s02b · s03a s03b s03c s03d · s04a s04b · s05a s05b s05c s05d · s06a s06b · s07a s07b ·
s08a s08b s08c s08d · s09a s09b · s10a s10b s10c

## Finishing commands (in order, from the repo root)
```bash
python3 films/_kit3d/import_voice.py films/_lessons/prefix-sum/3d            # cleans, transcribes and diffs every clip
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/prefix-sum/3d   # word timings; read every diff
#   only for beats flagged FAST (> 170 wpm):
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/prefix-sum/3d <beat> <155/wpm>
node films/_kit3d/build.mjs films/_lessons/prefix-sum/3d                     # must print no CUE WARNINGS
(cd films/_lessons/prefix-sum/3d/video && npx hyperframes lint)              # 0 errors
cd films/_lessons/prefix-sum/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/prefix-sum/3d films/_lessons/prefix-sum/3d/out/light.mp4   # RESULT PASS
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/prefix-sum/3d films/_lessons/prefix-sum/3d/out/dark.mp4    # RESULT PASS
node films/_kit3d/publish.mjs films/_lessons/prefix-sum/3d prefix-sum --track range-sum
npm run validate
```
Before the finals, board the real-voice build once (`python3 films/_kit3d/board.py out/light.mp4 keyframes/final-light …`)
because cue times move with the real pace. The stand-in folder can be deleted after that.

## Files
- `storyboard.json` (voice, narrator, characters blocks from the kit template; narration + delivery per beat).
- `code/examples.py` → `code/examples.json` → `scenes/data.js` (asserts against both traces).
- `verified_facts.md`, `sources.md`.
- `scenes/world.js` (road, milestone, bus, market, satchel, tool cards, rolling-digit DOM odometer, `paperTile` with
  top-face labels), `scenes/rows.js` (the site's nums + prefix picture in 3D: offset prefix row, pointers, window),
  `scenes/s01.js`–`s10.js` + `.cues.json`.

## Review notes
See the end of this file (updated after each round).

### Round 1 (light + dark, `keyframes/standin-*-r1/`)
- s01 30 s: the day row was cut at both ends. Pulled the camera back (z 22.6 to 26).
- s02 76 s: slab 5 was cut on the right. Recentred the rain camera.
- s05: the "10 · 2 · 15" strip touched the right edge. Moved it to x 1540.
- s09: Tara and Arjun peeked under the panels. They are hidden now.
- s10 self-test: the pair was crowded at the left edge. Moved the camera left and back.
- Dark: the reddish dusk sky in s01 is kept on purpose. Gray: the subject separates in every frame. Phone: every value is readable.

### Round 2 (light + dark, `keyframes/standin-*-r2/`)
- These boards come from snapshots of the stand-in build at the same 22 times, made like board.py's board, phone and gray sheets. The shared render lock was held for more than 2 h, so the full drafts were not ready. `prefixsum-light-r2.mp4` and `prefixsum-dark-r2.mp4` are still queued into `../stand-in/out/`.
- Every round-1 fix shows in both themes. No frame has a cut subject or an overlapping label, values read at phone size, and gray separates everything.
- Left as is (minor): in s03 at about 112 s, the road roll is alone on screen for a moment before "Every evening". In dark, the s01 dusk sky reads strongly red.

### Round 3 (lead review fixes, `keyframes/standin-*-r3/`)
- Trap 3: the odometer climbs to 2,147,483,647, then shows 1,410,065,408 under "what a Java int stores". That is the real 32-bit wrap of 10,000,000,000 (`wrap32` in code/examples.py, checked with Java). Narration unchanged: it states no wrapped number.
- Light theme prefix cells: an empty cell is a light outline only, a filled cell is a cream tile with ink digits, and the yellow highlight is kept. Dark theme keeps the odometer windows.
- Text now at least 40 px: the Tara's-steps counters in s01 and s03, the tool card ("TOOL" and "index from 0"), "cancels", and the odometer labels. The "thousand steps a day" pill no longer balloons in the s01 close-up.
- s03: Tara stands at the start of the road with the "steps so far" odometer, so the road roll is never alone on screen.
- Dark s01: the sun glow is cut (0.75 to 0.12), so the sky is blue-black, not red.
- Drafts: `../stand-in/out/prefixsum-light-r3.mp4` and `prefixsum-dark-r3.mp4`, rendered through the lock and boarded with board.py into `keyframes/standin-light-r3/` and `standin-dark-r3/`. Also: the s10 self-test cells use the same light-theme cream tiles, and the s03 "steps so far" counter sits below the scene title.

### Polish pass (after r3 approval, visual only, no new board round)
- s03 wide shot pulled back a little, so the "end of day 20 / 142,000" tag sits clear of the right edge. "cancels" is larger.
- s07: the "RUNNING" label is now 40 px, and the running pill is larger.
- s10: Arjun stands apart from Tara (x −4.7), so they no longer merge.
- Index digits under the rows: 40 to 48 px.
- Checked with snapshots at 140, 150, 330, 466 and 230 s (light). The stand-in is rebuilt: 0 CUE WARNINGS, lint 0 errors. The r3 drafts in `../stand-in/out/` predate this pass; the final renders will include it.

**Status: locked for recording. No finals until the voice arrives.**
