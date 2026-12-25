# Hash Maps & Sets: cinematic lesson film (series entry 7, "The Library Rule")

## Status (2026-12-09): LIGHT THEME ONLY, narration FROZEN
- **Finished up to the voice step.** Facts, storyboard, all 10 scenes and every cue are built; the film is reviewed in both themes on the stand-in voice.
- **Voice:** 5 of 24 clips are real Gemini clips (s01a, s01b, s01c, s02a, s02b, unchanged). The other 19 beats wait for the user's recordings. No TTS is running: the Gemini retry loop was stopped on 2026-12-08.
- **Stand-in:** `films/_lessons/hash-maps/stand-in/` holds silent clips at 155 wpm. It runs 7:58, with 0 CUE WARNINGS and 0 lint errors. The light draft is `stand-in/out/draft-light.mp4` (coordinator's render, board in `stand-in/keyframes/light-final/`). Build without THEME: the default must stay light. Never publish from the stand-in.
- **Not done (needs the real voice):** the final light render, QA, publish, validate. No dark renders: we are light theme only.

## Beats waiting for voice (19)
s03a s03b(Tara) s03c · s04a · s05a s05b s05c · s06a s06b · s07a(Tara) s07b s07c · s08a s08b · s09a · s10a s10b(Tara) s10c s10d.
Each has `narration` (polished for the ear) and a `delivery` line in `storyboard.json`. Tara is Leda: curious and excited. The narrator is Charon, Indian English.

## Storyboard (about 1,150 words)
| Scene | Title | Beats | Picture |
|---|---|---|---|
| s01 | A million books | a, b (Tara), c | Instanced shelf field; the looks counter races to 1,000,000; Arjun walks to shelf 6,404 |
| s02 | What you need first | a, b | Arrays callback: the lockers whoosh to 7,342; the satchel; the machine gives "Kite Journey" → 2,607 twice |
| s03 | The library rule (signature) | a, b (Tara), c | The title drops in; the gears roll 84 → … → 6,404; the beam lands on one shelf of 10,000; collision at 2,388; the click sentence |
| s04 | Name it | a | A bookcase morphs into a five-bucket case: key, value, hash function, bucket, collision, chaining; 8 % 5 = 3 |
| s05 | Put and get | a, b (predict), c | All 19 put-get trace frames; predict at frame 5 (chain or overwrite) |
| s06 | Search or compute | a, b | The slow walk vs. the machine; crowded bucket 2 → 11 buckets |
| s07 | Two Sum | a (Tara), b, c | Two-sum trace: 8 3 2 4 6, target 9 → [1, 4]; 499,500 pairs vs 1,000 lookups |
| s08 | Three traps | a, b | No order (12 17 8); changing a key ("River Tale(s)"); store-first gives [0, 0] |
| s09 | Spot it | a | Green and red tables; the three trigger questions |
| s10 | Lamps on | a, b (Tara), c, d | Recap; self-test key 6 → bucket 1; pause; answer; end card "▶ Stage: Put & get" |

## Files
- `code/examples.py` → `code/examples.json`, `scenes/data.js` (asserted); `code/make_traces.py` → `scenes/traces.js`
- `storyboard.json`; `scenes/sNN.js` and `sNN.cues.json`; `scenes/library.js` (the film-only module)
- `verified_facts.md`, `sources.md`
- Boards and stills: `keyframes/draft-light/` (round 1), `keyframes/round2-light/`, `round3-light/`, `round4-light/` (snapshot checks of the fixes)

## Finishing commands (in order, from the repo root)
```
python3 films/_kit3d/import_voice.py films/_lessons/hash-maps/3d      # reads films/_review/voice-scripts/inbox/hash-maps/<beat>.wav
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/hash-maps/3d   # read every diff
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/hash-maps/3d <beat> 0.9   # only for clips flagged > 170 wpm
node films/_kit3d/build.mjs films/_lessons/hash-maps/3d               # must print no CUE WARNINGS
(cd films/_lessons/hash-maps/3d/video && npx -y hyperframes@0.10.22 lint)
cd films/_lessons/hash-maps/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx -y hyperframes@0.10.22 render --fps 30 --quality delivery -o ../out/light.mp4
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/hash-maps/3d out/light.mp4    # RESULT PASS
node films/_kit3d/publish.mjs films/_lessons/hash-maps/3d hash-maps --track put-get
npm run validate
```
Notes:
- `npx hyperframes` (latest) asks npm for 0.10.23, which isn't published yet. Pin `hyperframes@0.10.22` until it is.
- If a real transcript writes numbers as digits ("22", "6404"), the cues already carry digit alternatives. Add more there if the build warns.
- Check the s01 return walk and the s05 frame timing once the real clips set the pace.

## Voice notes
- s01c was slowed to 0.9 (164 wpm) and s02b to 0.88 (166 wpm).
- Watch for "mod" (key mod five) and the long numbers in s03 ("six thousand, four hundred and four"; "two thousand, three hundred and eighty-eight").

## Known issues
- Fixed after round 1:
  - The signature beam was too strong: it now has a soft falloff at its edges and is dimmer in both themes, with less bloom in s03 and s06.
  - Arjun and Tara are drawn 1.7× in s07, Arjun stands behind the number row, and the camera and HUD moved left.
  - The s09 pills no longer overlap: the spacing and table size changed.
  - The s09 frame went black in dark. The cause is a kit bug: card() in dark copies a colour string into a THREE.Color, which gives NaN, and bloom spreads it over the whole frame. Worked around in the film by passing THREE.Color objects. The kit is untouched.
  - s03 plaque overlap, the clipped "1 shelf" display in s06, the s08 head pill overlapping the case, the s10 recap card overlap, and the s05 stat card edge.
- Round 3, from the coordinator's review:
  - s01 looks card brought into frame
  - s05 stats card brought into frame; "same key: update" now shows on the hash line while 12:a becomes 12:d. The count stays 3, matching trace frames 8–10.
  - s06 looks card now appears at 0.4 s
  - s07 Arjun's name label removed (it covered tile 8)
  - s09: all six cards land within about 1.2 s and lift when named; the "not this" cards now name the better tool; bigger characters, moved off the headers
- Still open: none known. The labels in the wide s09 shot are on the small side, but readable.
