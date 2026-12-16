# Fast & Slow Pointers cinematic film (kit v2): state

**Status (2026-12-09):** storyboard, `code/examples.py`, `verified_facts.md`, `sources.md`, all 10 scenes and cues are done and
reviewed on a **stand-in voice** (silent clips at 155 wpm, `../stand-in/`). Build: 0 CUE WARNINGS, lint 0 errors.
**Waiting for voice:** the user records all 28 clips by hand. No TTS was run for this film (no make_audio.py, no words.py,
no Gemini keys). Finals are NOT rendered and the film is NOT published.

## Story (Gate 1, self-reviewed)
Dawn at the village station square: a race track of numbered stones vanishes into ground fog. Straight to the gate, or a loop?
Tara (slow, one step) and Arjun (fast, two steps) carry lanterns. Tools first (the fair train's couplings; two pointers),
the tortoise and the hare on a straight road and on a ring, then the stones become the site's node boxes 3, 2, 0, −4.
The Stage's cycle preset runs in the fog: fast vanishes past −4 and comes out behind slow, the gap shrinks 2, 1, 0, they meet
on −4. **Signature (s05f):** the fog lifts in slow motion, the hidden arrow from −4 back to 2 draws on (coral, then green)
and a spark of lantern-light runs once round the proved loop. Mood: dawn fog → clear morning → late-morning sun.

| # | Scene | Beat (reference) | On screen | Cast line |
|---|---|---|---|---|
| s01 | A race in the fog | cold open | fogged track, stones 3 and 2, lanterns; hook question top centre in 1 s; ×1 / ×2 | Tara |
| s02 | What you need first | prereqs | fair-train carriages morph into stones; last arrow → null, then swings back ("never ends"); two pointers +1 / +2; tool cards → satchel | – |
| s03 | The tortoise and the hare | idea + click | straight road: hare at the gate, tortoise exactly halfway; road bends into a ring; hare laps and catches her; "Different speeds meet again only on a loop" | Arjun |
| s04 | Name it | name it | node boxes 3 2 0 −4, linked list / node / head / slow / fast / cycle; "each lap: slow 1 step · fast 2 steps"; the tail's arrow leads into fog: null? or back? | – |
| s05 | Watch it run | run (cycle) + predict + SIGNATURE | laps 1–3 with slow/fast/gap counter; fast through the fog; predict pause (trace frame 7); meet on −4, return true; fog lifts, loop revealed | Tara |
| s06 | A notebook, or two lanterns | slow vs smart | notebook stack → 10,000 lines vs 2 lanterns; time O(n) both; memory O(n) vs O(1) | – |
| s07 | Two more jobs | other tracks | middle 1..5 → 3; cycle start 4 8 15 16 23 42 → meet 23, reset, meet 15 | – |
| s08 | Three traps | traps | `fast.next and fast` crash on null (1..6) → fixed, slow on 4; fast one ahead → phase 2 never meets → both on head, 15; leap over? gap 2 1 0 | Tara |
| s09 | Spot it | spot it | reach for it / not this columns | – |
| s10 | The fog has lifted | recap + self-test + your turn | 3 lines + tools; 10 20 30 40 → slow stops on 30; end card Stage · Detect a cycle | Tara |

Character lines: 5 (Tara 4, Arjun 1), each under 20 words, none a definition.

## Beats waiting for voice (all 28)
Record each as `films/_review/voice-scripts/inbox/fast-and-slow-pointers/<beat>.wav` (Gemini voice: narrator **Charon**,
Tara **Leda**, Arjun **Puck**; style block = the storyboard's narrator/character profile + notes + the beat's `delivery`).
`python3 films/_kit3d/voice_scripts.py` (run by the lead; it rewrites every film's script) writes the ready-to-paste script
`films/_review/voice-scripts/fast-and-slow-pointers.md` from this storyboard.

| Beat | Speaker | Words | Note |
|---|---|---|---|
| `s01a` | Narrator | 46 |  |
| `s01b` | Tara | 13 |  |
| `s01c` | Narrator | 41 |  |
| `s02a` | Narrator | 63 |  |
| `s02b` | Narrator | 35 |  |
| `s03a` | Narrator | 51 |  |
| `s03b` | Narrator | 25 |  |
| `s03c` | Arjun | 14 |  |
| `s03d` | Narrator | 36 |  |
| `s04a` | Narrator | 72 |  |
| `s05a` | Narrator | 34 |  |
| `s05b` | Narrator | 39 |  |
| `s05c` | Tara | 13 |  |
| `s05d` | Narrator | 8 |  |
| `s05e` | Narrator | 43 | gap 2.5 s |
| `s05f` | Narrator | 23 |  |
| `s06a` | Narrator | 55 |  |
| `s06b` | Narrator | 37 |  |
| `s07a` | Narrator | 45 |  |
| `s07b` | Narrator | 49 |  |
| `s08a` | Narrator | 42 |  |
| `s08b` | Tara | 6 |  |
| `s08c` | Narrator | 61 |  |
| `s09a` | Narrator | 77 |  |
| `s10a` | Narrator | 53 |  |
| `s10b` | Tara | 11 |  |
| `s10c` | Narrator | 8 |  |
| `s10d` | Narrator | 39 | gap 2.2 s |

## Finishing commands (in order, from the repo root)
```bash
F=films/_lessons/fast-and-slow-pointers/3d
python3 films/_kit3d/import_voice.py $F                      # clean, loudnorm, edge-check, transcribe + diff each clip
node films/_kit3d/build.mjs $F >/dev/null                      # first build only creates $F/video (words.py runs there); cue warnings here are expected
python3 ~/.claude/skills/learn-video/scripts/words.py $F        # word timings; read every diff
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py $F <beat> 0.9   # only for beats import_voice flags FAST (>170 wpm); then rerun words.py
node films/_kit3d/build.mjs $F && (cd $F/video && npx hyperframes lint)  # must show no CUE WARNINGS, 0 errors
cd $F/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality draft -o ../out/draft.mp4   # optional check
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py $F $F/out/light.mp4    # RESULT PASS
python3 ~/.claude/skills/learn-video/scripts/qa_video.py $F $F/out/dark.mp4     # RESULT PASS
python3 films/_kit3d/board.py $F/out/light.mp4 $F/keyframes/final-light && python3 films/_kit3d/board.py $F/out/dark.mp4 $F/keyframes/final-dark
node films/_kit3d/publish.mjs $F fast-and-slow-pointers --track cycle
npm run validate
```
Cue phrases avoid compound numbers ("twenty-three" tokenises differently in script and transcript) and "k-th".
If a real read rephrases a cue phrase, build.mjs prints a CUE WARNING: fix the phrase in `scenes/<sid>.cues.json`.

## Stand-in (review copy)
```bash
python3 films/_kit3d/placeholder_voice.py films/_lessons/fast-and-slow-pointers/3d     # rerun after every storyboard/scene edit
node films/_kit3d/build.mjs films/_lessons/fast-and-slow-pointers/stand-in
cd films/_lessons/fast-and-slow-pointers/stand-in/video
export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality draft -o ../out/draft-light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality draft --variables '{"theme":"dark"}' -o ../out/draft-dark.mp4
```
Never publish from `stand-in/`; delete it once the real film is built.

## Files
- `code/examples.py` → `code/examples.json` → `scenes/data.js` (asserts against all three traces).
- `scenes/world.js` (stones/carriages = node boxes, arrows, null box, cinder track, fog bank, station square, pointer pins,
  notebook pages, HUD helpers), `scenes/film.js` (setup, cast with role pills, the rho track geometry), `scenes/s01..s10.js` + cues.
- `verified_facts.md`, `sources.md`, review boards in `keyframes/`.

## Review
Stand-in length 7:31 (451 s). Review rounds, both themes, board + phone + gray each:
- Round 0 (scene build): hyperframes snapshots per scene (fixed pill overlaps, tight close-ups, s03 runner scale, s07/s08/s10
  framing, dark far-zone backdrops, floor tone, notebook stack, found tint for gray, s04 stub, the s05 signature camera).
- Round 1: `keyframes/r1-light/`, `keyframes/r1-dark/` (board.jpg, phone.jpg, gray.jpg; 20 frames). Fixed: s09 "not this"
  card ran off the right edge; s04 pills touched; s07 row A cut on the left, row B cut on the right, slow/fast pins stacked;
  dark found boxes (−4, 15, 4, 30) lost their value label (now deep green on the bright box).
- Round 2: `keyframes/r2-light/`, `keyframes/r2-dark/`: clean in both themes; every value readable at phone size; the
  found box and the subject stand out in gray.
Boards were cut from `hyperframes snapshot` stills of the stand-in build (exact frames, same pixels as a render), because the
shared render lock had a queue of ~29 jobs. The draft renders (`../stand-in/out/draft-light.mp4`, `draft-dark.mp4`) were queued
through with_lock; if they are missing, rerun the two stand-in draft commands above before finals.

- Round 3 (lead review, visual only; narration LOCKED): the s05 signature now cranes to an overhead shot, the runners step
  down in front of −4 and the pills step aside, so −4 → 2 closes a visible loop; the spark runs the whole ring (2 → 0 → −4 → 2)
  at full brightness. s09 card now reads "k-th from end → a gap, not two speeds" (matches the voice). s10 answer card and the
  green 30 wait until slow lands on 30. All on-screen text ≥ 40 px (satchel, tool kicker, counter captions, s09 headers,
  s10 "pause" line; the handwritten "node" in s04 removed). s04/s05 fog thinned (op 0.4/0.45) and the s04 fog shot keeps
  the cast and pills in frame. Boards: `keyframes/r3-light/`, `keyframes/r3-dark/` (from the draft renders).

## Known issues
- From directly above, the ring is the row plus the U-shaped return (a "D"), not a circle; node labels are smaller there.
- s09 on screen shortens "the k-th node from the end" to "k-th from end".
- No real-voice timing yet: cues are on stand-in words; check 0 CUE WARNINGS after words.py.
