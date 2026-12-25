# Linked Lists cinematic film (kit v2): state

**Status (2026-12-09):** all 11 scenes and cues built; script polished for the ear with a `delivery` field on every
beat without a clip. 9 real Gemini clips exist (s01a to s05a, in `audio/`, untouched). **Waiting for the user's voice**
for the 16 beats below. A stand-in film (`../stand-in/`, placeholder voice, 7:50) builds with 0 cue warnings and
0 lint errors and has been reviewed in light and dark (snapshot rounds, then board.py on the draft renders,
`../stand-in/keyframes/`). No finals rendered, nothing published.

**Beats waiting for voice (16):** s05b, s06a, s06b, s06c, s06d, s07a, s07b, s08a, s09a, s09b, s09c, s10a, s11a, s11b,
s11c, s11d. Script with delivery notes: `films/_review/voice-scripts/linked-lists.md`. Drop the WAVs (named
`<beat>.wav`) in `films/_review/voice-scripts/inbox/linked-lists/`.

## Story (Gate 1, self-reviewed)
The village fair's treasure hunt: each clue says only where the next is hidden. Arjun wrote a new clue for between clue 2
and 3. Lockers (arrays) would shift every later clue; the fair's little train shows the other way: the order lives in the
couplings. Signature: in s06 the world slows to 0.2× while 20's coupling lifts off 30 and swings onto 25, with 30 and 40
sitting on chalk marks ("carriages moved 0"); s07 replays it beside the lockers.

| # | Scene | Beat (reference) | On screen | Lines |
|---|---|---|---|---|
| s01 | The treasure hunt | cold open | clue posts + arrows, red bench, oak; hook question; Arjun's new clue; ghost shift; "?" | Arjun |
| s02 | What you need first | prereq: arrays | lockers 0–5, 10 20 30 40, 25 into locker 2 → 2 moves; 10,000 → 9,998; tool card to Tara | – |
| s03 | A train of carriages | idea | train 12 7 31 5, couplings, buffer stop; Tara holds the front, hops through 1–3; click | Tara |
| s04 | Name it: a linked list | name it | carriages morph to node boxes; value / next link / end: null; ▲ head; "lose the head" | – |
| s05 | Walk the list | run (traverse) | Arjun = curr hops 3→5→8→2→null; total 0 3 8 16 18; O(n) | – |
| s06 | Slip in a clue | run (insert, main) + predict | hop to 20; 25 on a siding; predict pause; slow-mo re-hook; moved 0, links 2 | Tara |
| s07 | Lockers vs links | slow vs smart | lockers shift (2, 9,998, O(n)) vs 2 link writes O(1); 999 hops vs 1 jump | – |
| s08 | The other moves | other tracks | delete (bypass), reverse (arrows flip), merge (zip) | – |
| s09 | Three traps | traps | wrong order (self-loop, 30/40 roll away, lost → fixed); null.next crash → check; list[3] → walk 3 | Tara |
| s10 | Spot it | spot it | reach-for / not-this columns | – |
| s11 | At dusk | recap + self-test + your turn | lights on; 3 lines + tool; head.next.next → 25; end card Stage · Insert | Tara |

Character lines: 5 (Arjun 1, Tara 4), each under 20 words, none a definition.

## Files
- `code/examples.py` → `code/examples.json` → `scenes/data.js` (asserts against the traces).
- `scenes/fair.js` (film world: node/carriage morph, arrow, null stop, track, lockers, fair, clue post),
  `scenes/film.js` (setup, cast with role pills), `scenes/s01..s11.js` + cues.
- `verified_facts.md`, `sources.md`.

## Voice notes
- s01a (171), s01b (220), s01c (173 wpm) slowed with slow_clip.py (0.9, 0.78×0.97, 0.9).
- "curr" is heard as "kerr"/"ker": that is the usual pronunciation; cues avoid the word.
- Cue phrases avoid compound numbers ("twenty five" tokenises to 20 5, the transcript writes 25).

## Finishing commands (run from the repo root, in this order)
```bash
# 1. clean and check the recorded clips (moves them into 3d/audio/)
python3 films/_kit3d/import_voice.py films/_lessons/linked-lists/3d
# 2. word timings
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/linked-lists/3d
# 3. only for clips words.py flags as too fast (>170 wpm); then rerun words.py
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/linked-lists/3d <beat> 0.9
# 4. build the real film (must print no CUE WARNINGS) and lint
node films/_kit3d/build.mjs films/_lessons/linked-lists/3d && (cd films/_lessons/linked-lists/3d/video && npx hyperframes lint)
# 5. final renders, light and dark, through the shared lock
cd films/_lessons/linked-lists/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd -
# 6. QA (both themes)
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/linked-lists/3d films/_lessons/linked-lists/3d/out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/linked-lists/3d films/_lessons/linked-lists/3d/out/dark.mp4
# 7. publish to the site (main track: insert)
node films/_kit3d/publish.mjs films/_lessons/linked-lists/3d linked-lists --track insert
# 8. validate
npm run validate
```
After step 4, check the s06 signature (cues nn / cn / look drive the 0.2x slow-mo) and the s11 answer cue against the
real timings with `python3 films/_kit3d/board.py`.

Stand-in (for review only): `python3 films/_kit3d/placeholder_voice.py films/_lessons/linked-lists/3d` then
`node films/_kit3d/build.mjs films/_lessons/linked-lists/stand-in`. It copies 3d/, so edit scenes only in 3d/scenes.
