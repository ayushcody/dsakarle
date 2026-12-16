# Dynamic Arrays (vectors) cinematic film: state

(work in progress; see end of file for status)

## Storyboard (Gate 1, self-reviewed)
| # | Scene | Beat type | What happens | Cast line |
|---|---|---|---|---|
| s01 | A cousin at the door | cold open | 4-room flat full, grey neighbours both sides, Meera at the door; "Where does the new item go?"; title | Tara: "Where does she sleep?" |
| s02 | What you need first | prereq | locker corridor callback: same width, side by side, 3 widths to locker 3, fixed, wall of the next classroom; Array card into the satchel | |
| s03 | Moving house | idea | 8-room flat, truck carries 4 boxes (one per person), Meera takes the 5th room, old flat handed back; 3 cousins walk in; "A move costs n, and buys n rooms" | Arjun: "a lot of carrying" |
| s04 | Name it | name | flat morphs into data = 7 3 9 4 _ _ _ _, size = 4, capacity = 8, next push lands here; dynamic array / vector / list | |
| s05 | Watch it run | run | push track frames 0-19, predict pause on frame 9, grow to 8, copy 4, write 9, push 2; 6 pushes, 4 copies < 12 | |
| s06 | Why it stays cheap | SIGNATURE | time-lapse: flats 4 -> 8 -> 16, boxes become bricks, 2n line climbs; 12 vs 32; amortised O(1) | Tara: "never catches the line" |
| s07 | Plus one, or double? | slow vs smart | +1 tower 114 bursts the line, x2 tower 12; 1,000 pushes: 499,500 vs 1,023 | Arjun: "Why double?" |
| s08 | The other track: pop back | other tracks | pops lower size; shrink 16 -> 8 at a quarter, 4 copies | |
| s09 | Three traps | traps | every push slow? (14 of 16 one write); size vs capacity (slot 6); old address dangling | |
| s10 | Spot it | spot it | examples -> "reach for it"; notWhen -> "not this" | |
| s11 | Everyone has a room | recap + self-test + end | dusk; 3 lines + Array card; capacity 1, 9 pushes -> 1+2+4+8 = 15 < 18; "Your turn" Push back | Tara: self-test |

## Status (2026-12-08): READY FOR THE USER'S VOICE
Everything up to the voice step is done: storyboard (16 unvoiced beats polished for the ear, each with a "delivery" line),
examples.py, facts, 11 scenes + cues, film helpers `scenes/flats.js` and `scenes/hudbits.js`. Reviewed on the stand-in copy
(`../stand-in/`, silent clips at 155 wpm): build 0 CUE WARNINGS, lint 0 errors, draft renders light and dark, board rounds in
both themes (see `../stand-in/keyframes/`). No finals rendered, nothing published, this folder's audio/ untouched.
Length on the stand-in: 7:57 (the real reads should land a little shorter; if over 8:00, trim s06a or s07b).

## Beats waiting for voice (16)
s05a s05b s05c s05d · s06a s06b(Tara) s06c · s07a(Arjun) s07b · s08a · s09a · s10a · s11a s11b(Tara) s11c s11d
Already voiced and valid (8): s01a s01b s01c s02a s03a s03b s03c s04a (s02a, s03a, s04a were slowed with slow_clip.py).

## Finishing commands (in order, from the repo root)
```bash
python3 films/_kit3d/import_voice.py films/_lessons/vectors/3d      # cleans + checks the WAVs in films/_review/voice-scripts/inbox/vectors/
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/vectors/3d      # read every diff
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/vectors/3d <beat> 0.9   # only beats flagged above 170 wpm
node films/_kit3d/build.mjs films/_lessons/vectors/3d && (cd films/_lessons/vectors/3d/video && npx hyperframes lint)   # 0 CUE WARNINGS, 0 errors
cd films/_lessons/vectors/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/vectors/3d films/_lessons/vectors/3d/out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/vectors/3d films/_lessons/vectors/3d/out/dark.mp4
node films/_kit3d/publish.mjs films/_lessons/vectors/3d vectors --track push
npm run validate
```
Cue phrases to watch after words.py: s05 ("Push seven", "seven three", "five steps"), s07 ("a hundred and fourteen" / "114"),
s11 ("then two", "still under eighteen"). If a recording rewords a cue phrase, edit scenes/<sid>.cues.json.

## Known issues
- s05 cue times are tuned to the stand-in timing; once the real s05 clips exist, re-check the predict pause (gap 2.5 s) and that each copy appears only when its arc lands.
- s10 now deals from a face-down deck from the first second (no empty-tray wait). The flip now finishes before landing and the label appears only once it lands, so it no longer passes over landed cards.
- Dark theme: every scene calls lift(W) (key ×1.7, ambient/hemisphere ×2.2); array tiles use a lighter warm tone (#6A6157); s10 trays, cards and deck are lighter. Don't scale the floor material: it is unlit and goes white.
- s10 rendered blank in dark (WebGL output went to NaN when the sun disc and window glow were both on, with the cards in view). Fixed: s10 now uses s09's mood (sun 0.55), with no sun disc and no window glow. Confirmed in the full dark draft review/draft-dark-r3.mp4.
- `hyperframes snapshot` is unreliable in dark (WebGL frames are sometimes captured blank); judge dark from a real draft render.
- placeholder_voice.py deletes and rebuilds stand-in/ (out/, keyframes/ and logs too). Keep renders and boards in films/_lessons/vectors/review/. For scene-only edits, copy 3d/scenes/*.js into stand-in/scenes and run build.mjs.
- Film length with stand-in timing: 7:55. Real Charon pace (~165 wpm) should land near 7:30. If it runs over 8:00, trim s06a or s07b.

## Review boards (2026-12-09)
- Round 1: films/_lessons/vectors/review/r1-dark/{board,phone,gray}.jpg (dark stills). The r1 light board was reviewed, then lost when placeholder_voice.py wiped stand-in/.
- Round 2 (full draft renders): films/_lessons/vectors/review/r2-light/{board,phone,gray}.jpg and films/_lessons/vectors/review/r2-dark/{board,phone,gray}.jpg, from review/draft-light.mp4 and review/draft-dark.mp4 (the s10 dark fix came after these renders).
- Round 3 (dark, full draft): films/_lessons/vectors/review/r3-dark/{board,phone,gray}.jpg. s10 3D deal confirmed; s05/s06 open close on their first element; s03 labels enlarged.
