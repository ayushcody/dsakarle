# Graphs cinematic lesson film ("The Course Map"): state

**Status (2026-12-09): ready for voice.** Storyboard, `code/examples.py`, `verified_facts.md`, `sources.md`, all 11 scenes and cues are
built and reviewed on a silent stand-in voice (`../stand-in/`, 155 wpm): **7:54 (474.5 s), 11 scenes, 31 beats, 1,065 words**,
0 CUE WARNINGS, lint 0 errors / 0 warnings. **No voice work was done** (no make_audio.py, words.py, TTS or Gemini key). Finals are NOT
rendered and nothing is published. Narration is FINAL and FROZEN (locked at review round 2, unchanged by round 4); only visual fixes after that.
**Light theme only** (series decision): no dark render; publish maps the dark slot to light.

Main Stage track: `order` (6 courses, order 0 1 2 3 4 5; predict pause on trace frame 9: erasing 1->4, node 4 still waits).
Lists track in s05, cycle track + Dijkstra / Union-Find / Kruskal shots in s07. Signature: roads draw themselves between the villages
(s03); in s07 the loop 3->4->5->3 glows red with a red bead running round it, beside the impossible pair.
World: six villages in the valley, one course each; indegree = padlocks on the village gate (plus the page's 'in 2' badge).

## Storyboard

| # | Start (stand-in) | Scene | Beats | What you see |
|---|---|---|---|---|
| s01 | 0:00 | Which course first? | s01a, s01b (Tara), s01c | Morning in the valley. Six small villages (round plazas with paper houses and a lantern), numbered 0-5 on the word, no roads yet. A sticky note 'take this one first'; village 4 glows amber with 'needs 1, 2' (1 and 2 tinted), vi... |
| s02 | 0:39 | What you need first | s02a, s02b | Tool 1: the library from the Hash Maps film: a shelf per key (teal key blocks 0, 1, 2), each shelf holding that village's neighbours as books; pill 'a list per village'. Card 'Hash map: one list per key' drops into Tara's satch... |
| s03 | 1:09 | Roads between villages | s03a, s03b (Arjun), s03c | SIGNATURE (part 1): roads draw themselves across the valley between the six villages: two-way roads, one-way roads with arrowheads, an amber road 'costs more'; 'no top village'; a teal bead runs round a loop. Arjun at the cross... |
| s04 | 1:50 | Name it: nodes and edges | s04a, s04b | The valley becomes the lesson page's picture (shape): houses sink away, leaving five nodes 0-4 and five edges. Pills 'node', 'an edge: one road'; node 3 coral with 'degree 3: three neighbours' and the page's 'deg' badges. Then ... |
| s05 | 2:24 | Build the lists | s05a, s05b | The Stage's lists track (data/lists/trace.json): the five-node graph above, five empty list rows below. Edge 0-1 glows coral; 1 drops into row 0; then 0 drops into row 1 ('both ways'). Then the rest at speed, two entries per ed... |
| s06 | 2:55 | Watch it run: course order | s06a, s06b, s06c, s06d, s06e, s06f (Tara), s06g | The Stage's main track, order (data/order/trace.json, all 21 frames): the six villages as a directed graph, arrows for the hook's rules. Locks on each village gate count its indegree, with the page's badge 'in 2'. A queue (tick... |
| s07 | 4:33 | Spot the cycle | s07a, s07b, s07c | Evening clouds roll in. The cycle track (data/cycle/trace.json): three roads change to 3 -> 4 -> 5 -> 3. Kahn runs at speed: 0, 1, 2 come out; the queue empties. SIGNATURE: the loop of three roads glows error red and a pulse of... |
| s08 | 5:21 | Try every order? | s08a, s08b | Left: a flicker of orders of the six courses, each checked (red x or green tick), counters 'orders to try 720', 'valid 5', '10 courses 3,628,800'. Right: the six villages in one tidy pass, each node taken once (green) and each ... |
| s09 | 5:59 | Three traps | s09a, s09b | Three vignettes, each failing in error red, then fixed in found green. (1) LeetCode pairs [1,0] [2,0] [3,1] [3,2] on cards; unflipped arrows give order 3 1 2 0 (red, 'backwards'); flipped arrows give 0 1 2 3 (green). (2) A two-... |
| s10 | 6:38 | Spot it | s10a | Two framed panels over the valley: 'reach for it' (found green) takes Course Schedule, Course Schedule II, Find the Town Judge; 'not this' (error red) takes 'one parent each: a tree', 'only look up by key: hash map', 'count isl... |
| s11 | 7:08 | The map is done | s11a, s11b (Tara), s11c, s11d | Golden dusk; lanterns glow, the order 0 1 2 3 4 5 lights green village by village; three recap lines and both tool cards. Tara's self-test: four courses (0->1, 0->2, 1->3, 2->3) with locks and badges 0 1 1 2; held pause; answer... |

## Beats waiting for voice (all 31)

Every beat has `narration` and `delivery` in `storyboard.json`. Narrator Charon unless a speaker is named (Tara = Leda, Arjun = Puck;
blocks copied from `films/_kit3d/storyboard.template.json`). Character lines: 4 (s01b, s03b, s06f, s11b).
Held pauses: s06e `gap_before` 2.5 s (predict), s11c `gap_before` 2.0 s (self-test).
Recording script: `python3 films/_kit3d/voice_scripts.py` (lead only) writes `films/_review/voice-scripts/graphs.md`.

| Beat | Speaker | Words | Delivery |
|---|---|---|---|
| s01a | Charon | 41 | Warm storyteller, unhurried; a small lift on 'take this one first'; a thinking pause at the ellipsis; stress 'four' and 'five'. |
| s01b | Tara | 14 | Tara, curious and excited, a little overwhelmed; a rising question on 'first'; quick and bright on 'losing track'. |
| s01c | Charon | 33 | Gentle and encouraging; slow down and drop a little on 'each demand the other'; land 'a graph' warmly, as the title. |
| s02a | Charon | 36 | Friendly recap pace; a lift on 'Remember the library'; stress 'its own list'; light and clear on the last clause. |
| s02b | Charon | 30 | Same easy pace; a smile on 'ticket counter'; even rhythm on 'first in, first out'; stress 'decide'. |
| s03a | Charon | 41 | Calm and visual, like pointing at a map; stress 'both ways', 'one-way' and 'cost more'; a thinking pause at the ellipsis; open and easy on 'start anywhere'. |
| s03b | Arjun | 10 | Arjun, steady and a bit playful; working it out aloud; stress 'one-way road'; a light rise on 'right'. |
| s03c | Charon | 43 | Warm agreement on 'Exactly'; slow and clear on 'one comes before four'; a small pause before 'a graph is things'; stress 'links'; relaxed on the last line. |
| s04a | Charon | 36 | Clear naming tone; a small pause before 'node' and before 'edge'; stress 'three edges'; land 'degree is three' slowly. |
| s04b | Charon | 40 | Steady and clear; read 'one, two, four' slowly, one number per beat; say 'V plus E' carefully; a small pause at the ellipsis, then settle on 'no more'. |
| s05a | Charon | 42 | Calm demo pace; stress 'empty'; clear on 'one goes into zero's list'; a small turn on 'But'; stress 'both ways'. |
| s05b | Charon | 29 | A little quicker, like a time-lapse; stress 'once from each end'; land 'ten' clearly; slow down for 'one, two, four'. |
| s06a | Charon | 42 | Clear and patient; stress 'into'; a small pause before 'indegree'; stress 'two locks' and 'two courses'. |
| s06b | Charon | 48 | Calm demo pace, one action per sentence; stress 'no locks'; brisk on 'erase its roads'; a beat at the ellipsis, then lighter on 'two follows'. |
| s06c | Charon | 28 | Even pace; stress 'frees'; clear on 'behind two'; slow down and lower the voice on 'Now comes the road from one to four'. |
| s06d | Charon | 17 | Drop almost to a hush on 'Pause here'; stress 'two locks'; let the question hang at the end. |
| s06e | Charon | 34 | Answer with quiet confidence on 'No'; stress 'still waits' and 'isn't done yet'; a small lift of relief on 'finally free'. |
| s06f | Tara | 11 | Tara, excited and quick, connecting the dots; a rise on 'last'; stress 'three and four'. |
| s06g | Charon | 42 | Building like a little climb; short pauses between the takes; read the order slowly, one number per beat; warm and certain on the last line. |
| s07a | Charon | 34 | A little mysterious; stress 'back to three'; brisk through the steps; slow on the ellipsis and drop on 'the queue is empty'. |
| s07b | Charon | 43 | Serious but calm; stress 'also waiting'; a pause before 'That loop is a cycle'; a small smile of recognition on the last line. |
| s07c | Charon | 34 | Brisk tour-guide energy; say each name clearly, like a title; even rhythm across the three. |
| s08a | Charon | 37 | Playful challenge on 'Why not'; stress 'seven hundred and twenty' and 'only five'; a little awe on 'three and a half million'. |
| s08b | Charon | 50 | Calm and certain; stress 'once' both times; land 'thirteen'; say 'order V plus E' slowly and clearly; light on the last line, stress 'V squared'. |
| s09a | Charon | 37 | Friendly warning tone; slow and careful on 'a comma b'; stress 'take b first' and 'from b to a'; a knowing turn on 'backwards'. |
| s09b | Charon | 51 | Clear pause before 'Second' and 'Third'; stress 'both lists'; gentle on 'still a course'; a small pause at the ellipsis; a hint of surprise on 'looks like a cycle'. |
| s10a | Charon | 68 | Brisk and practical; say the problem names clearly, like titles; a small turn of voice on 'But'; even rhythm through the three 'not this' cases; a lift on 'the next lesson'. |
| s11a | Charon | 45 | Gentle, winding down; a breath between the three lessons; stress 'one list per node', 'no locks' and 'a cycle'. |
| s11b | Tara | 17 | Tara, excited and quick; real lift on 'My turn!'; clear on the numbers; a curious rise on the question. |
| s11c | Charon | 20 | Bright reveal; count calmly; a small pause at the ellipsis; warm and pleased on 'more than one'. |
| s11d | Charon | 12 | Quiet and inviting; slow; a gentle smile in the voice. |

## Finishing commands (in order, from the repo root)

1. Put the recorded clips, named `<beat>.wav` (or mp3/m4a), into `films/_review/voice-scripts/inbox/graphs/`, then clean and check them:
   `python3 films/_kit3d/import_voice.py films/_lessons/graphs/3d`
2. Word timings and transcript diff (read every diff; reword misreads and re-record):
   `python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/graphs/3d`
3. Only for clips flagged above 170 wpm:
   `python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/graphs/3d <beat>`
4. Build the real film and lint (expect 0 CUE WARNINGS, 0 errors). Real timings differ from the stand-in, so draft-render and board it once more:
   `node films/_kit3d/build.mjs films/_lessons/graphs/3d`
   `cd films/_lessons/graphs/3d/video && npx hyperframes lint`
5. Final renders (from `films/_lessons/graphs/3d/video`, through the lock):
   ```bash
   export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
   python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
   ```
6. QA, must print RESULT PASS:
   `python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/graphs/3d out/light.mp4`
7. Boards of the finals: `python3 films/_kit3d/board.py films/_lessons/graphs/3d/out/light.mp4 films/_lessons/graphs/3d/keyframes/final-light`.
8. Publish: `node films/_kit3d/publish.mjs films/_lessons/graphs/3d graphs --track order`
9. `npm run validate`

## Review rounds (snapshots of the stand-in build: board, phone and gray sheets in `../stand-in/keyframes/`)

- **Look test** (s03, s04, s07, both themes: `look-light/`, `look2-{light,dark}/`): fixed houses hiding badges (houses moved behind-left),
  tiny locks (bigger, in front of the gate), Arjun shot cropping 4, cycle close-up cropped, other-track titles over the nodes,
  dark plazas and roads blooming white with white numbers (darker plaza, dark numbers on every plaza).
- **Round 1** (44 frames per theme: `r1-{light,dark}/`): fixed Tara standing on village 2 (s01), library clipped and Tara huge in the
  foreground (s02), the s03 store push-in cropping village 2, node 5 badges cut at the right edge (s06/s07 wider), s08 graph cropped,
  s09 lonely course 6 off screen, s10 trays as garish slabs (now framed panels), s11 tool pills under the answer rows.
- **Round 2** (44 frames: `r2-{light,dark}/`): fixed sticky notes unreadable in dark (yellow on yellow), the s02 pill under the eyebrow,
  s08 matrix card over the graph (now top centre), trap 3 framing, the s06 predict push-in putting HUD rows over nodes 2 and 4.
  Checked by `r3-{light,dark}/`. Dark reads as a lit olive valley with glowing lanterns, never mostly black; text >= 40 px (badges 44,
  values 52-84).
- **Draft render:** `../stand-in/out/draft-light.mp4` only (queued behind the shared `render-films` lock; log `render-light.log`).
  By the coordinator's request no dark draft was queued: the dark theme was checked with `npx hyperframes snapshot` stills
  (`look2-dark/`, `r1-dark/`, `r2-dark/`, `r3-dark/`). Dark is now dropped (light only).
- **Round 4** (coordinator's board of the light draft, `keyframes/light-final/`; checked by light snapshots `r4*-light/`):
  s08 steps card showed a mid-pass '10 = 5 + 5' on the 6-node map; it now shows only the code's values, 13 = 6 + 7
  (`examples.json` naive.kahn / V / E), from 'that's thirteen steps', matching s08b. s08 erased roads turn green instead of fading
  to 0.2, and the small graph is spread so every road reads. s10 panels appear with their first card and the cards fade in place
  (no empty panels). s11 recap card opens with its first line visible. Cameras pulled back in s01, s02, s06, s11 so every node
  (and Tara / Arjun) is in frame.

## Known flaws (minor)

- s01 opens on villages fading in with numbers arriving on "numbered zero to five" (sync rule), so the first 5 s show unlabeled plazas.
- s07 packs the signature and three other-track shots (about 3 s each) into one scene.
- s10 keeps the valley graph faintly behind the two panels.
- Gate badges ("in 1") are 44 px, readable on the phone board but small.

## Files
- `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (asserts against all six traces and the topic).
- `scenes/valley.js` (film-only: meadow, villages, roads with arrowheads, padlocks, `graphView`, HUD rows, tool cards, bead),
  `scenes/run.js` (trace frame -> graph state), `scenes/s01..s11.js` + `*.cues.json`.
- `verified_facts.md`, `sources.md`.

