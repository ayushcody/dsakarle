# Searching ("Phone vs Drawer"): cinematic lesson film, series entry 13

## Status (2026-12-09)
**Built and reviewed on stand-in (silent) voice. Waiting for the user's recorded voice clips.** No TTS was run and no
Gemini key was used: the user records every clip. Finals are NOT rendered and nothing is published.
- Storyboard (24 beats, 1,123 words, 4 character lines) with a `delivery` note on every beat; all 10 scenes and cues built.
- Stand-in: `../stand-in/` (made by `placeholder_voice.py` at 155 wpm). Build: **0 CUE WARNINGS**, lint **0 errors**.
  Stand-in length **8:06** (485.9 s); Charon usually reads a little faster, so expect about 7:40–8:00 with the real voice.
- Review: look test (s01, s04, s05) + two full snapshot rounds in light and dark, then draft renders of both themes
  (`../stand-in/out/draft-light.mp4`, `draft-dark.mp4`) with boards in `keyframes/` (see Review below).

## Storyboard
| # | Scene | Beats | Beat type | What happens | Cast line |
|---|---|---|---|---|---|
| s01 | Phone vs drawer | s01a, s01b, s01c | cold open | Arjun's phone jumps to P, Priya in ≈ 2 s; Tara reads Grandma's slips, "up to 500"; title | Tara: "same question… why is the drawer so slow?" |
| s02 | What you need first | s02a, s02b | prereq | lockers 0–7, jump to the middle (3); 16 sorted cards halve 16→8→4→2→1; two tool cards into the satchel | |
| s03 | Three ways to keep things | s03a, s03b | idea | pile / shelf in title order / catalogue card "shelf 4, slot 12"; 500 vs 9 vs ≈1; raw→scan, sorted→halve, hashed→jump | |
| s04 | Name it (SIGNATURE) | s04a, s04b, s04c | name | linear search; sorted ring 0 1 2 4 5 6 7 turns, is cut, unrolls into 4 5 6 7 0 1 2; drop/pivot glows coral; lo/hi/mid; "this half is in order"; search space | Tara: "it drops from seven to zero!" |
| s05 | Watch it run | s05a, s05b (gap 2.5 s), s05c | run | search track, all 14 trace frames on 6 7 8 1 2 3 4 5, target 2; sorted half lit amber each round; predict pause on frame 2; found at 4 in 3 rounds | |
| s06 | Scan or halve | s06a, s06b | slow vs smart | 1,000,000 names: scan "up to 1,000,000" vs halving window, 20 looks; O(n) / O(log n) (×2 list → +1 look) / O(1) on average; "just scan" once | |
| s07 | The other track: the minimum | s07a, s07b | other track | min track on 4 5 6 7 0 1 2: mid vs last cell, 3 rounds, 0 at index 4; "▶ Stage: Find the minimum" | Arjun: "the smallest number in a rotated list?" |
| s08 | Three traps | s08a, s08b | traps | plain binary search misses 7 (mids 3 5 6 7) → fix finds index 1; duplicates 1 0 1 1 1 → O(n); wrong yardstick on 1 2 3 4 5 returns 4 not 1 | |
| s09 | Spot it | s09a | spot it | green table: the 3 lesson examples; red table: unsorted data, a linked list | |
| s10 | Dusk | s10a, s10b, s10c, s10d (gap 2.2 s) | recap + self-test + end | lamps on; recap 3 lines + tool cards; self-test target 5, mid holds 7 → keep left, 5 at index 1; end card "▶ Stage: Search a rotated array" | Tara: "My turn!…" |

Mood arc: morning (s01) → clear day (s02–s09, a light overcast in the traps) → golden dusk (s10). Transitions: kit dip only.

## Beats waiting for voice (all 24)
Narrator (Charon): s01a s01c s02a s02b s03a s03b s04a s04c s05a s05b s05c s06a s06b s07b s08a s08b s09a s10a s10c s10d
Tara (Leda): s01b s04b s10b · Arjun (Puck): s07a
Exact texts and delivery notes are in `storyboard.json` (`narration`, `delivery`). `python3 films/_kit3d/voice_scripts.py searching`
writes ready-to-paste scripts to `films/_review/voice-scripts/searching.md` (not run here, to leave the shared README alone).
Recordings go to `films/_review/voice-scripts/inbox/searching/<beat>.wav`.

Watch in the transcripts: "O of n" / "O of log n" / "O of one" may come back as "O(n)", "of n" etc. (cues `on`, `logn`, `o1`
in `scenes/s06.cues.json` start with those words: add alternatives if build.mjs warns); "lo" may be heard as "low"
(cues `lo`, `lo4`, `lo2` in s04/s05: add `"low …"` alternatives); "2D" in s09 (`p3`).

## Finishing commands (in order, from the repo root)
```bash
python3 films/_kit3d/import_voice.py films/_lessons/searching/3d          # cleans, transcribes and diffs each clip
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/searching/3d   # read every diff; reword + re-record misreads
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/searching/3d <beat> 0.9   # only beats flagged FAST (>170 wpm)
node films/_kit3d/build.mjs films/_lessons/searching/3d                  # must print no CUE WARNINGS
(cd films/_lessons/searching/3d/video && npx hyperframes lint)            # 0 errors
cd films/_lessons/searching/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd ../../../../..
python3 films/_kit3d/board.py films/_lessons/searching/3d/out/light.mp4 films/_lessons/searching/3d/keyframes/final-light   # and dark
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/searching/3d films/_lessons/searching/3d/out/light.mp4   # RESULT PASS
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/searching/3d films/_lessons/searching/3d/out/dark.mp4    # RESULT PASS
node films/_kit3d/publish.mjs films/_lessons/searching/3d searching --track search
npm run validate
```
Then delete `films/_lessons/searching/stand-in/` (never publish from it).

## Files
- `storyboard.json` (voice/narrator/characters blocks copied from the kit template; `delivery` on every beat)
- `code/examples.py` → `code/examples.json` → `scenes/data.js` (asserts every number); `code/make_traces.py` → `scenes/traces.js`
- `scenes/home.js` (film-only: phone, drawer, book pile/shelf, catalogue box, satchel, `arrRow` array with ring layout and
  lo/hi/mid markers that fan out when they share a cell, `frameState` for rotated-array trace frames, HUD helpers)
- `scenes/s01.js`–`s10.js` + `sNN.cues.json`; `verified_facts.md`; `sources.md`; `keyframes/`

## Review
See the end of this file.

### Review (draft renders, stand-in voice, 8:06)

Rounds 1 and 2 were snapshot reviews: round 1 in light, round 2 in light and dark, 24 frames each, plus a targeted dark check of s06 and s09. Everything they found was fixed. Round 3 is the full draft renders, checked in both themes.

- Boards (board / phone / gray in each):
  - `keyframes/draft-light/board.jpg`, `phone.jpg`, `gray.jpg`
  - `keyframes/draft-dark/board.jpg`, `phone.jpg`, `gray.jpg`
- Drafts: `../stand-in/out/draft-light.mp4`, `../stand-in/out/draft-dark.mp4`
- Result: every scene reads in both themes and in gray. Roles stay distinct in gray (amber frame, raised coral mid, sunk ruled-out cells).
- Flaws left (minor, not yet fixed):
  - s05 wide shot: the `hi` label touches the right edge of the frame.
  - s06: the `scan` tag is partly hidden behind the HASH MAP card. In dark, the lower halve strip is very dim; only its window stands out.
  - s06: the halving picture is proportional, so the window reaches one card before the counter ends.
  - Characters are small in the wide shots.
  - Trap 1: `lo` and `mid` sit close together.
  - The dark world is dim overall (kit ground).
  - The runtime is a little over 8 min at the stand-in pace. Recheck it with the real voice.

### Review r3 (after the lead review; narration LOCKED, visual fixes only)

- s06 counter: it was off by one ("8 looks · 7,812"). It now reads `n looks · bigSteps[n] left`, giving 8 looks · 3,906, and ends at 20 looks · found. The halving picture uses a log scale, so it lands on one card at the same look as the counter.
- s06 "scan"/"halve" tags fade out before the O plates. The dark strip colours are brighter.
- s05: camera pulled back, so `hi` sits inside the frame. Its small target plate was removed (the TARGET card already shows the value).
- Pointer names that share a cell now fan out 0.95 instead of 0.62 (trap 1 lo/mid).
- s10: Tara's small "5" value plate was removed (the chip already states the target). The mid-shot is wider, so `hi` fits.
- Push-ins at s01, s02 and s10 openings, where the narration names Tara, with her name pill shown. The s01 "same question" shot is tighter.
- Boards: `keyframes/r3-light/{board,phone,gray}.jpg`, `keyframes/r3-dark/{board,phone,gray}.jpg`. Build 8:06, 0 cue warnings, lint 0 errors.
