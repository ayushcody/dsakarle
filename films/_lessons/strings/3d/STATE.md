# Strings 3D lesson film ("The Letter Tiles"): state

**Status (2026-12-08):** finished up to the voice step. 12 of 24 clips are real Gemini clips (s01a to s05b). The user will
record the other 12. Their narration is polished for the ear and each has a `"delivery"` line in `storyboard.json`.
Every scene and cue is built. The stand-in (`../stand-in/`, silent clips at 155 wpm) builds with 0 CUE WARNINGS and lints
with 0 errors. It runs about 7:46. Light and dark drafts: `../stand-in/out/draft-light.mp4` and `draft-dark.mp4`. Boards: `../stand-in/keyframes/`.
No make_audio.py or TTS was run for these beats, and nothing has been published.

**Beats waiting for voice (12):** s05c, s06a, s06b, s07a, s08a, s08b, s09a, s10a, s10b (Tara), s10c, s10d, s10e.
Put the recordings in `films/_review/voice-scripts/inbox/strings/<beat>.wav`.

## Storyboard (Gate 1, self-reviewed)
| # | Scene | Beats | What happens |
|---|---|---|---|
| 1 | The word contest (cold open) | s01a, s01b Tara, s01c | Notice board: "Word contest: same backwards?"; entries "Racecar!" and "race car"; junk circled; Tara: copy every entry?; title Strings; "no copies" |
| 2 | What you need first | s02a, s02b, s02c Arjun | Locker callback becomes a shelf of 9 tiles, indexes 0..8; tool card "Array: numbered slots" goes into Tara's satchel; Tara and Arjun take the two ends ("Race you to the middle!") |
| 3 | Glued-down tiles (idea) | s03a, s03b Arjun, s03c | Glue glints; reading is free; Arjun tugs a tile and it won't move; one change means a whole new row (Race bar!); a tray, glued once; the click sentence |
| 4 | Name it | s04a | Wooden tiles morph into the site's picture: s, cells 0..8, ␣, left and right markers, junk "skipped" |
| 5 | Watch it run (SIGNATURE) | s05a, s05b, s05c (gap 2.5 s) | Trace frames 0..9: junk tiles fade to ghosts as the hands pass; matches link with arcs of light; predict pause on frame 7; the hands meet; true; "just two numbers" |
| 6 | Copy or walk | s06a, s06b | Filter/lower/reverse lay out 3 rows = 21 tiles versus 0 for two hands; the cost table O(n)/O(n) versus O(n)/O(1) |
| 7 | The other track | s07a | anagram to nagaram: counts a3 n1 g1 r1 m1 spent to 0, true |
| 8 | Three traps | s08a, s08b | A pile of copies, then two hands; R=82 and r=114 compared as they are (false), then lower-case both; += lays out rows 1..7 (28 tiles), then a tray glued once (7) |
| 9 | Spot it | s09a | Notice board: Valid Palindrome, Valid Anagram, Group Anagrams; not this: longest stretch (sliding window), first letters (trie) |
| 10 | Results at dusk | s10a, s10b Tara, s10c, s10d (gap 2.2 s), s10e | Recap lines and the tool card; self-test "Race a car" held, then walked: e and a mismatch, false; end card "Step through it", Palindrome track |

There are 4 character lines (Tara 2, Arjun 2). Light theme: a sunny morning that turns to golden dusk. Dark theme: a night fair lit by lanterns.

## Files
- `storyboard.json`, `code/examples.py` (checks itself against `../data/*/trace.json`) → `code/examples.json` → `scenes/data.js`
- `scenes/tiles.js` holds the film's own props: letter tiles, the shelf, mitten hands, light threads, bunting with lanterns, the notice board, the tray, the ▲ marker, and a lantern spotlight at night
- `scenes/s01..s10.js` and `*.cues.json`; `verified_facts.md`, `sources.md`

## Voice notes
- These clips were slowed with `slow_clip.py` because they ran above 170 wpm: s01b 0.9, s02a 0.82, s02b 0.76, s02c 0.8 then 0.95, s03a 0.88, s03b 0.82, s04a 0.92.
- Parakeet heard "Race car" in s05a as "Riska". The Gemini transcript reads "racecar", so the clip is fine. No cue uses that word.

## Finishing (in order, from the repo root)
```bash
python3 films/_kit3d/import_voice.py films/_lessons/strings/3d        # cleans + checks the user's WAVs from films/_review/voice-scripts/inbox/strings/
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/strings/3d
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py ...          # only for clips import_voice/words flag above 170 wpm
node films/_kit3d/build.mjs films/_lessons/strings/3d                   # must print no CUE WARNINGS
(cd films/_lessons/strings/3d/video && npx hyperframes lint)
export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
cd films/_lessons/strings/3d/video
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/strings-light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/strings-dark.mp4
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/strings/3d/out/strings-light.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/strings/3d/out/strings-dark.mp4
node films/_kit3d/publish.mjs films/_lessons/strings/3d strings --track palindrome
npm run validate
```
If a recorded clip's words differ from the storyboard, fix the cue phrase in `scenes/<sid>.cues.json`, not the clip.
The s06 "walk" cue lists two spellings ("two hand" / "twohand") so it matches either transcript.

## Review log
- Look test 2026-12-07: `keyframes/look-light/`, `out/draft14.mp4` (s01 to s04, real audio).
- 2026-12-08: the light-theme arcs are now a bright core in a deep-green sheath, so they hold up in grayscale. Dark theme keeps the glow.
- 2026-12-09, review round 1 (`../stand-in/keyframes/r1-{light,dark}/`): fixed the s05 predict close-up (the hand pills overlapped the HUD and each other, and the row was cropped), the s06 wide shot (both shelves were cropped, and the left/right pills overlapped at the meet), and s09 (the board was empty for about 5 s, so it now opens on a "When do you reach for string tricks?" card, and the characters are brought into frame). The s10 self-test HUD quotes "Race a car" in bold.
- Review round 2 (`../stand-in/keyframes/r2-{light,dark}/` with board, phone and gray sheets): passes in both themes. Minor issues remain: in s09, Tara and Arjun sit partly below the frame at the board's corners, and in the s06 wide shot the cost table covers the dimmed copy rows (on purpose).
- Round 3 (dark, `../stand-in/keyframes/r3-dark/`): s04's cells now have the cream face with dark ink in dark mode, and Tara and Arjun are out of the s09 shot. The stand-in was regenerated, which wiped the earlier light draft and the r1/r2 boards; re-render light if needed.
