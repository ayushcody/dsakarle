# Heaps cinematic lesson film ("The Emergency Room"): state

**Status (2026-12-09): ready for voice.** Storyboard, `code/examples.py`, `verified_facts.md`, `sources.md`, all 11 scenes and
cues are built and reviewed on a silent stand-in voice (`../stand-in/`, 155 wpm): **7:57 (477.3 s), 11 scenes, 27 beats,
1,076 words**, 0 CUE WARNINGS, lint 0 errors / 0 warnings. **No voice work was done** (the user records every clip; no
make_audio.py, words.py, TTS or Gemini key). Finals are NOT rendered and nothing is published. Narration is FINAL (locked at the
start of review round 2); only visual fixes were made after that.

Main Stage track: `push` (5 3 8 6 2 4 -> [2, 3, 4, 6, 5, 8]; predict pause on trace frame 4, "3 under 5: swap").
Pop track frames 0-8 in s06; k-th largest track in s08. Signature: s04, the tree falls level by level into one array.
World: the valley clinic in the evening (calm triage queue, priority cards, no one hurt or shown unwell).

## Storyboard

| # | Start (stand-in) | Scene | Beats | What you see |
|---|---|---|---|---|
| s01 | 0:00 | Who goes next? | s01a, s01b (Tara), s01c | Evening at the valley clinic. A calm waiting room: a bench of patients, each holding a priority card (code: bench), more benches behind, a docked counter '40 waiting'. Tara at the triage desk with a clipboard; the doctor's door... |
| s02 | 0:46 | What you need first | s02a, s02b | Tool 1: the lantern tree from the Binary Trees film: one top lantern, two below it, ropes as links; pills 'root' and 'children'. Card 'Binary tree: up to two children' drops into Tara's satchel. Tool 2: the locker corridor from... |
| s03 | 1:21 | The pyramid board | s03a, s03b (Arjun), s03c | Arjun pins seven priority cards on a wall board in a pyramid (the lesson's shape: 2; 4, 3; 9, 5, 8, 6), cards linked by cords. On 'no bigger than the two cards' a coral bracket shows one parent and its two children with '<=' pi... |
| s04 | 2:08 | Name it: a min-heap | s04a, s04b | The board becomes the lesson page's picture: min-heap tree 2; 4, 3; 9, 5, 8, 6 with pills 'min-heap', 'parent <= both children' and 'smallest is always the root'. SIGNATURE: the tree's cards lift off level by level and fall int... |
| s05 | 2:52 | Watch it run: push | s05a, s05b, s05c, s05d (Tara), s05e | The Stage's push track (data/push/trace.json) with tree above and array below, both updating together. Pushes 5, 3, 8, 6, 2, 4. A new card lands in the next free cell (coral), compares with its parent (indigo ring), swaps by tr... |
| s06 | 4:13 | The doctor calls: pop | s06a, s06b | The Stage's pop track (data/pop/trace.json) on the heap 2 4 3 6 5 9 7. The doctor's door lamp lights; the root card 2 flies out through the door (found green). The last card 7 (index 6) jumps up into the empty root, the array s... |
| s07 | 4:58 | One path, not forty | s07a, s07b | Two halves of the clinic wall. Left: forty small cards in a row; 're-sort' sweeps every card; counter 'cards touched' to 40. Right: the same forty cards as a six-level tree of small tokens; a new card 1 joins at the bottom and ... |
| s08 | 5:38 | The other track | s08a | The Stage's k-th largest track (data/kth-largest/trace.json): the stream 3 2 3 1 2 4 5 5 6 on a row at the top; a small min-heap below grows to five, then the smallest pops out (amber), sixteen frames at speed. 'k = 4'. Ends ho... |
| s09 | 6:02 | Three traps | s09a, s09b | Three vignettes, each failing in error red, then fixed in found green. (1) The push result array 2 3 4 6 5 8 read left to right: 6 before 5 flashes red 'a heap is not sorted'; then popping gives 2 3 4 5 6 8 in green. (2) Two li... |
| s10 | 6:38 | Spot it | s10a | Two trays on the triage desk: 'reach for it' (found green) takes Kth Largest Element in an Array, Kth Largest Element in a Stream and Last Stone Weight; 'not this' (error red) takes 'sorted once: just sort', 'next larger than x... |
| s11 | 7:12 | A quiet clinic | s11a, s11b (Tara), s11c, s11d | Late evening; the waiting room nearly empty, lamps lit. Three recap lines and both tool cards from the satchel. Tara's self-test: a nine-card heap array (code: selftest) with index 3 in coral; 'where are the children of index 3... |

## Beats waiting for voice (all 27)

Every beat has `narration` and `delivery` in `storyboard.json`. Narrator Charon unless a speaker is named (Tara = Leda,
Arjun = Puck; blocks copied from `films/_kit3d/storyboard.template.json`). Character lines: 4 (s01b, s03b, s05d, s11b).
Held pauses: s05c `gap_before` 2.5 s (predict), s11d `gap_before` 2.0 s (self-test).
Recording script: `python3 films/_kit3d/voice_scripts.py` (lead only) writes `films/_review/voice-scripts/heaps.md`.

| Beat | Speaker | Words | Delivery |
|---|---|---|---|
| s01a | Charon | 55 | Calm, warm storyteller; unhurried; stress 'Forty' and 'most urgent'; a small turn of voice on 'the wrong rule'. |
| s01b | Tara | 15 | Tara, a little flustered but curious; real surprise on 'A two'; let the question rise on 'every time'. |
| s01c | Charon | 35 | Gentle and reassuring; slow down on 'almost all of its work'; a smile on 'smarter', and land 'a heap' as the title. |
| s02a | Charon | 40 | Friendly recap pace; a lift on 'Remember the lantern tree'; stress 'at most two', and a small pause before 'the root'. |
| s02b | Charon | 40 | Same easy pace; light and quick on 'jump straight to'; a thinking pause at the ellipsis, then a hint of mystery on 'the same thing'. |
| s03a | Charon | 44 | Bright, a little conspiratorial on 'Arjun has an idea'; slow and clear on the rule; stress 'no bigger'. |
| s03b | Arjun | 14 | Arjun, steady and pleased with himself, a bit playful; stress 'never'. |
| s03c | Charon | 48 | Warm agreement on 'Exactly'; slower on the two pairs; a thinking pause at the ellipsis, then confident on 'that's enough'; stress 'one short path'. |
| s04a | Charon | 44 | Clear naming tone; a small pause before 'min-heap'; stress 'every parent'; a hush of delight on 'the tree is really an array'. |
| s04b | Charon | 59 | Rhythmic as the cards fall, one number per beat; slow and careful on 'two i plus one, and two i plus two'; stress 'three and four'. |
| s05a | Charon | 58 | Calm, even demo pace; read the six numbers slowly; stress 'next free slot' and 'at the end'. |
| s05b | Charon | 15 | Drop almost to a hush on 'Pause here'; let the question hang, with a tiny pause before 'or stop'. |
| s05c | Charon | 38 | Answer with quiet confidence on 'It swaps'; stress 'smaller'; relaxed and quicker through eight and six. |
| s05d | Tara | 11 | Tara, excited and quick; real delight on 'Ooh'; stress 'most urgent'. |
| s05e | Charon | 60 | Building like a little climb on the two swaps; a short pause at the ellipsis; settle for the last push; read the final array slowly; stress 'one short path'. |
| s06a | Charon | 52 | Steady and clear; a small lift on 'the doctor's door opens'; stress 'the last card'; slower on 'it has to sink'. |
| s06b | Charon | 54 | Thoughtful; stress 'smaller'; a curious rise on 'Why the smaller?', then the answer plainly; warm close on 'ready for the next call'. |
| s07a | Charon | 58 | Building contrast; stress 'every card' and 'all forty'; brisk and bright on 'only six levels'; a little awe on 'a million', then calm on 'twenty levels'. |
| s07b | Charon | 34 | Calm and certain; stress 'one level'; say 'order log n' and 'order one' slowly and clearly; light and easy on the last line. |
| s08a | Charon | 52 | Brisk tour-guide energy; stress 'never more than four'; clear count on the four numbers; land 'four, is the answer' with a small pause before it. |
| s09a | Charon | 34 | Friendly warning tone; slow on the array; a beat at the ellipsis, then stress 'six comes before five'; firm and simple on 'keep popping'. |
| s09b | Charon | 46 | Clear pause before 'Second' and 'And third'; say the library names carefully; stress 'max-heap'; a knowing smile on the last line. |
| s10a | Charon | 78 | Brisk and practical; say the problem names clearly, like titles; a small turn of voice on 'But'; even rhythm through the three 'not this' cases. |
| s11a | Charon | 44 | Gentle, winding down; slow the three lessons slightly, a breath between them; stress 'always on top' and 'just an array'. |
| s11b | Tara | 12 | Tara, excited and quick; real lift on 'My turn!'; a curious rise on the question. |
| s11c | Charon | 7 | Quiet and inviting; slow; a gentle smile in the voice. |
| s11d | Charon | 29 | Bright reveal on 'seven and eight'; count calmly with a small pause at the ellipsis; warm, encouraging close on 'step through it yourself'. |

## Finishing commands (in order, from the repo root)

1. Put the recorded clips, named `<beat>.wav` (or mp3/m4a), into `films/_review/voice-scripts/inbox/heaps/`, then clean and check them:
   `python3 films/_kit3d/import_voice.py films/_lessons/heaps/3d`
2. Word timings and transcript diff (read every diff; reword misreads and re-record):
   `python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/heaps/3d`
3. Only for clips flagged above 170 wpm:
   `python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/heaps/3d <beat>`
4. Build the real film and lint (expect 0 CUE WARNINGS, 0 errors). Real timings differ from the stand-in, so draft-render and board it once more:
   `node films/_kit3d/build.mjs films/_lessons/heaps/3d`
   `cd films/_lessons/heaps/3d/video && npx hyperframes lint`
5. Final renders (from `films/_lessons/heaps/3d/video`, through the lock):
   ```bash
   export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
   python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
   ```
6. QA, must print RESULT PASS (light only; publish maps the dark slot to light):
   `python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/heaps/3d out/light.mp4`
7. Boards of the finals: `python3 films/_kit3d/board.py films/_lessons/heaps/3d/out/light.mp4 films/_lessons/heaps/3d/keyframes/final-light`.
8. Publish: `node films/_kit3d/publish.mjs films/_lessons/heaps/3d heaps --track push`
9. `npm run validate`

## Review rounds

- **Look test** (s01, s04, s05, both themes): fixed people hidden behind cards, Tara behind the desk, pills over the eyebrow.
- **Round 1** (27 frames per theme, snapshots of the stand-in): `keyframes/r1-light/{board,phone,gray}.jpg`, `keyframes/r1-dark/...`.
  Fixed: s03 sibling label over the root (now a docked card), s05 preview row under the HUD, s06 "now calling" sign over the
  counter, s08 stray shelf, s09 header over the root, s10 tray saturation, light-theme role tints too pale in gray (x1.5).
- **Round 2** (26 frames per theme): `keyframes/r2-light/{board,phone,gray}.jpg`, `keyframes/r2-dark/...`. Fixed: s08 stream row
  touching the eyebrow (row lowered, closing camera pulled back). Dark reads as a lit evening room, not black; text >= 40 px.
- **Draft render:** `../stand-in/out/draft-light.mp4` (light only; the project is light theme only now, no dark renders).
- **Coordinator review of the light draft** (`../stand-in/keyframes/light-final/`), fixed and checked on snapshot stills
  (not re-rendered): s05 "values pushed" now counts values in the row (same data as "still to push"), so it ticks as each
  value lands; s08 the k-th heap's first card is up at 0.8 s and the popped card exits low right, clear of the stream row;
  s10 all six cards (3 problem names, 3 "not this → X") sit over their mats within about 1 s and light up as the narration
  names them; s05/s06 Tara and Arjun moved in, name labels dropped; s01 back-bench cards lowered so faces show.
  Stand-in rebuilt: 7:57, 0 CUE WARNINGS, lint 0/0. **Narration frozen.**

## Known flaws (minor)

- s04 at the "the tree is an array" line the board is empty for about 2 s while the cards sit in the shelf row (by design: the
  tree has just fallen into the array; it rises back at "kids").

## Facts corrected

- The old flat storyboard's Dijkstra and heapsort claims were dropped (not taught on the Stage tracks this film uses).
- Main track is `push`; pop is shown with its own trace frames 0-8 in s06, not folded into push.
- Python `heapq` is a min-heap by default (3.14 adds `heappush_max` and friends); C++ `priority_queue` is max on top; Java
  `PriorityQueue` is min on top (sources fetched 2026-12-09, see `sources.md`).

## Files
- `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (asserts against all three traces and the topic's shape).
- `scenes/clinic.js` (film-only: clinic room, benches, patients, priority cards, `heapView` tree + array with swaps, morphs,
  rings and arcs, cords, tool cards, HUD helpers), `scenes/s01..s11.js` + `*.cues.json`.
- `verified_facts.md`, `sources.md`, review boards in `keyframes/`.
