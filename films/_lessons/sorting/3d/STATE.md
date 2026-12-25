# Sorting film: state

**Status (2026-12-09):** whole film built up to the voice step. Stand-in voice (silent clips at 155 wpm from `placeholder_voice.py`) in `../stand-in/`: 7:52 (472.1 s), 11 scenes, 27 beats, 0 CUE WARNINGS, lint 0 errors / 0 warnings. Draft renders light + dark in `../stand-in/out/`, boards in `keyframes/`. Two+ review rounds done in both themes (snapshots plus board.py). **Not done on purpose:** voice, final renders, QA, publish.

Main Stage track: `insertion`. Running example: Stage track insertion (data/insertion/trace.json): nums [5, 2, 4, 6, 1, 3] -> [1..6], 12 comparisons, 9 slides; predict pause on frame 8 (key 4, left card 2 -> place). Merge track: [5, 2, 4, 7, 1, 3, 2, 6], 3 levels. A million: n(n-1)/4 = 249,999,750,000 moves (250 s at 1e9/s) vs n log2 n = 19,931,569 (0.02 s), 20 levels. Self-test: sorted hand 1..6 -> 5 comparisons, 0 slides. All in code/examples.json.

## Storyboard

| # | Start (stand-in) | Scene | Beats | What you see |
|---|---|---|---|---|
| s01 | 0:00 | Ten cards, a million papers | s01a, s01b (Tara), s01c | Morning on the school veranda. Tara at a wooden desk fans ten playing cards and slides them into order, one card at a time. Arjun drops a crate from the school office; papers spill into a tall stack labelled 1,000,000... |
| s02 | 0:44 | What you need first | s02a, s02b | Tool 1: the locker corridor from the Arrays film, six boxes 0-5; two boxes swap through a held-aside slot (amber). Card 'Array: swap two boxes' drops into Tara's satchel. Tool 2: a stack of eight papers splits in half... |
| s03 | 1:24 | Cards in hand, papers on the desk | s03a, s03b (Arjun), s03c | Close on Tara's hand: six cards 5 2 4 6 1 3; she lifts the 2 and slides it left past the 5. Then the desk: Tara's sorted pile (teal) tops 2, Arjun's (indigo) tops 1; only the two top papers glow; the lower one flies t... |
| s04 | 2:14 | Name it | s04a | Match-morph: Tara's cards flatten into the lesson page's array nums = 2 4 7 9 _ 3. Window 'sorted hand' over indexes 0-3; the key 5 lifts above the gap ('key held aside'); j pointer under index 3 (indigo); the 3 at th... |
| s05 | 2:41 | Watch it run | s05a, s05b, s05c, s05d (Tara), s05e | The Stage's insertion track (data/insertion/trace.json, 33 frames) on nums 5 2 4 6 1 3: key lifts, j compares, bigger cards slide right, key drops into the gap. HUD: comparisons / slides counters. Predict pause on fra... |
| s06 | 4:04 | Split, then merge | s06a | The Stage's merge track (data/merge/trace.json): eight papers 5 2 4 7 1 3 2 6 split down three levels to eight piles of one, then merge back up level by level: pairs, fours, then the final eight 1 2 2 3 4 5 6 7. Level... |
| s07 | 4:32 | A million papers | s07a, s07b, s07c (Arjun), s07d | SIGNATURE. Dusk light. Two towers on the courtyard. Left (indigo, 'one at a time'): papers rain forever into a tower that never fills; counter races to 250 billion moves, clock 'over 4 minutes'. Right (teal, 'split an... |
| s08 | 5:29 | The other tracks | s08a | Four quick shots, each a Stage preset from its trace: bubble (5 1 4 2 8, neighbours swap, early stop), selection (29 10 14 37 13, smallest to the front), quick (4 7 1 6 2 8 3 5, pivot 5 lands at index 4), heap (4 10 3... |
| s09 | 5:56 | Three traps | s09a, s09b | Three vignettes, each failing in error red then fixed in found green: (1) 'every sort is n log n?' quick sort, last pivot, on sorted 1-8: 28 comparisons, staircase of lopsided splits; random pivot fixes it. (2) Stabil... |
| s10 | 6:36 | Spot it | s10a | Two trays on the desk: 'reach for it' (found green) gets Sort an Array and Merge Intervals; 'not this' (error red) gets Sort Colors (only 0, 1, 2: count them) and 'only the top k' (a heap). |
| s11 | 6:59 | Sorted by sunset | s11a, s11b (Tara), s11c, s11d | Evening on the veranda, lantern lit; the crate is sorted into neat stacks. Three recap lines and both tool cards from the satchel. Tara's self-test: hand 1 2 3 4 5 6, 'how many cards slide?' Pause, then each key ticks... |

## Beats waiting for voice (all 27)

Every beat has `narration` and `delivery`. Narrator Charon unless a speaker is named. Recording script: `python3 films/_kit3d/voice_scripts.py sorting` (lead runs it) writes `films/_review/voice-scripts/sorting.md`.

| Beat | Speaker | Words | Delivery |
|---|---|---|---|
| s01a | Charon | 50 | Easy storyteller warmth, unhurried; light and quick on 'slide it into place'; a small turn of voice on 'Then Arjun'. |
| s01b | Tara | 15 | Tara, cheerful at first, then unsure; small pause at the ellipsis, and let 'right?' rise and hang. |
| s01c | Charon | 38 | Warm, with a knowing smile; slow down on 'hopeless'; let 'sorting' land as the title. |
| s02a | Charon | 44 | Friendly recap pace; a little lift on 'Remember the locker corridor?'; slow and clear on the three steps of the swap. |
| s02b | Charon | 47 | Calm and rhythmic, like cutting a deck; a beat after each 'again'; thoughtful pause at the ellipsis, stress 'already sorted'. |
| s03a | Charon | 47 | Gentle demonstration pace; read the six numbers slowly, one per beat; stress 'insertion sort' and 'short'. |
| s03b | Arjun | 16 | Arjun, steady and a bit playful, half hoping for a shortcut; stress 'all over'. |
| s03c | Charon | 54 | Reassuring, then building; stress 'two top papers'; a short pause before 'So here's the big idea', and land 'split the job' slowly. |
| s04a | Charon | 61 | Clear, labelling tone; a small pause before each new name: 'sorted hand', 'key', 'j', 'not placed yet'. |
| s05a | Charon | 64 | Calm, even demo pace; a short beat after each move; stress 'slides' and 'drops in'. |
| s05b | Charon | 32 | Slow down at 'This time'; drop almost to a hush on 'Pause here', and let the question hang. |
| s05c | Charon | 40 | Answer with quiet confidence; stress 'not bigger'; relaxed and quick on the six. |
| s05d | Tara | 9 | Tara, wide-eyed and amused; real surprise on 'everybody'. |
| s05e | Charon | 45 | Brisker through the slides like a little drumroll; then settle; stress 'twelve' and 'nine' with a small pause between. |
| s06a | Charon | 63 | Rhythmic, like dealing; quick and light on the pairs; slow down and count out the final row; stress 'three levels' and 'once'. |
| s07a | Charon | 62 | Building awe, steady pace; slow and heavy on 'two hundred and fifty billion'; trail off on 'keeps on raining'. |
| s07b | Charon | 39 | Crisp and bright, each level a step; stress 'twenty levels' and 'a fiftieth of a second'. |
| s07c | Arjun | 9 | Arjun, impressed and a little playful; stress 'blink'. |
| s07d | Charon | 21 | Quiet and certain; pause before 'For a million', and give 'everything' weight. |
| s08a | Charon | 61 | Brisk tour-guide energy; a small pause before each sort's name, and say each name clearly. |
| s09a | Charon | 38 | Friendly warning tone; stress 'every'; slow on 'already sorted'; a light, relieved 'A random pivot fixes that'. |
| s09b | Charon | 55 | Clear pause before 'The second' and 'The third'; stress 'stable'; firm and simple on the last line. |
| s10a | Charon | 51 | Brisk and practical; say the problem names clearly as titles; small turn of voice on 'But'. |
| s11a | Charon | 50 | Gentle, winding down; slow the three lessons slightly; stress 'nearly sorted' and 'only the tops'. |
| s11b | Tara | 15 | Tara, excited and quick; real lift on 'My turn!'; a curious rise on the question. |
| s11c | Charon | 7 | Quiet, inviting; slow; a gentle smile in the voice. |
| s11d | Charon | 40 | Bright reveal on 'None at all'; count calmly; warm, encouraging close on 'step through it yourself'. |

## Finishing commands (in order, from the repo root)

1. Drop the recorded clips, named `<beat>.wav` (or mp3/m4a), into `films/_review/voice-scripts/inbox/sorting/`, then clean and check them:
   `python3 films/_kit3d/import_voice.py films/_lessons/sorting/3d`
2. Word timings and transcript diff (read every diff; reword misreads, re-record):
   `python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/sorting/3d`
3. Only for clips flagged above 170 wpm:
   `python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/sorting/3d <beat>`
4. Build the real film and lint (expect 0 CUE WARNINGS, 0 errors). Real timings differ from the stand-in, so look at a draft + board again:
   `node films/_kit3d/build.mjs films/_lessons/sorting/3d`
   `cd films/_lessons/sorting/3d/video && npx hyperframes lint`
5. Final renders (from `films/_lessons/sorting/3d/video`, through the lock):
   ```bash
   export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
   python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
   python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
   ```
6. QA, both must print RESULT PASS:
   `python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/sorting/3d out/light.mp4`
   `python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/sorting/3d out/dark.mp4`
7. Boards of the finals (both themes): `python3 films/_kit3d/board.py films/_lessons/sorting/3d/out/light.mp4 films/_lessons/sorting/3d/keyframes/final-light` (and dark).
8. Publish: `node films/_kit3d/publish.mjs films/_lessons/sorting/3d sorting --track insertion`
9. `npm run validate`

## Facts corrected (see verified_facts.md, sources.md)
- Quick sort worst case: comparisons are (n-1)+...+1 = n(n-1)/2 (28 for 8 sorted items, re-run in code/examples.py), not the figure in template notes; n(n-1)/4 is insertion sort's *average* number of slides, said that way.
- Main Stage track is `insertion` (series plan said merge); the merge track is shown in s06.

## Kit
- `lib.js` `card()` dark-theme string colour bug: fixed by the lead; s10 workaround removed.

## Review rounds
- Round 1-2 (snapshots, both themes): fixed veranda pillars over subjects, beige-on-beige wall, tight cameras, s09 header overlap, s08 wrong track claim, near-black cards in dark, s10 black frame in dark (kit card() colour bug), s02 label, s05 Tara.
- Round 3 (board.py on drafts, both themes, board/phone/gray): fixed s06 "all 8 merged once" pills clipped off-screen and LEVELS counter over the rows (now one docked card, rows recentred, wider camera), s11 self-test card over the eyebrow, s04 and s06 labels cut at the left edge.
- Round 4 (lead review): dark lifted (warm key/fill + lifted fog/background via desk.js warmth(), lighter wall, green-grey chalkboards, chalk-white board labels); s06 opens close on nums and pulls out as levels grow, counter moved bottom-right; s05 Tara clear of the row, sorted-hand box includes the placed key; s03 opening wider; s09 trap 1 pushes in; s10 workaround dropped (kit card() fixed). Boards: `keyframes/r4-light/`, `keyframes/r4-dark/`. Narration locked.
- Older boards: `keyframes/stand-in-light/` and `keyframes/stand-in-dark/` (board.jpg, phone.jpg, gray.jpg; 24 frames each).

## Known flaws / watch at the real-voice pass
- s09 rows below the first sit dim until they are explained (by design, but dim on a still).
- Scene openings fade up for about half a second, so a still at a scene's first frame looks dim.
- All timings are stand-in (155 wpm); cue offsets may need nudging once real clips land.
