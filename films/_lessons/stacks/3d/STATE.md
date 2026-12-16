# Stacks cinematic lesson film ("The Canteen Plates"): state

**Status (2026-12-08): READY FOR VOICE.** The user records the remaining clips. Script polished for the ear (every unrecorded
beat has a `delivery` line in `storyboard.json`); the whole film is built and reviewed on a silent stand-in voice
(`../stand-in/`, 155 wpm, 0 CUE WARNINGS, lint 0 errors, check passes), draft renders `../stand-in/out/draft-light.mp4` and
`draft-dark.mp4`, boards in `../stand-in/keyframes/`. No finals rendered, nothing published, `audio/` untouched.

**Waiting for voice (21 beats):** s02a (reworded), s03c, s04a, s05a, s05b, s05c, s05d, s06a, s06b, s06c (Tara), s06d,
s07a, s07b, s08a, s09a (Arjun), s09b, s10a, s11a, s11b (Tara), s11c, s11d.
Recorded and kept: s01a, s01b, s01c, s03a, s03b (s03b Arjun is 227 wpm: slow it, see below).

## Finishing (in order, from the repo root)
```bash
python3 films/_kit3d/import_voice.py films/_lessons/stacks/3d            # cleans + checks WAVs from films/_review/voice-scripts/inbox/stacks/
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/stacks/3d   # read every diff against the script
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/stacks/3d s03b 0.7   # and any other beat flagged > 170 wpm (tempo = 155/wpm)
node films/_kit3d/build.mjs films/_lessons/stacks/3d                      # must print no CUE WARNINGS (fix phrases in scenes/sNN.cues.json)
cd films/_lessons/stacks/3d/video && npx hyperframes lint && npx hyperframes check
export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd .. && python3 ~/.claude/skills/learn-video/scripts/qa_video.py . out/light.mp4 && python3 ~/.claude/skills/learn-video/scripts/qa_video.py . out/dark.mp4   # both RESULT PASS
cd ../../../.. && node films/_kit3d/publish.mjs films/_lessons/stacks/3d stacks --track push-pop
npm run validate
```
Then delete `films/_lessons/stacks/stand-in/`.

## Storyboard (11 scenes, 26 beats, ~1,085 words, about 7.5 min)
| # | Scene | Beat (reference arc) | What happens | Cast line |
|---|---|---|---|---|
| s01 | How does undo know? | cold open | Canteen laptop: type / delete / paste slabs pile up; Ctrl+Z sends the top back, twice; long-history search beam; title "Stacks" | Tara: "It always knows exactly what I did last. How does it do that?" |
| s02 | What you need first | tools | Locker row (callback to arrays) stands on end; 4 9 2; boxes full 3, top = index 2; Arrays card into Tara's satchel | |
| s03 | The canteen plates | idea | Tara stacks 5 plates (blue at the bottom); Arjun wants the blue one; 4 come off first; click sentence | Arjun: "Can I have the blue plate at the bottom? It's my favourite." |
| s04 | Name it | name it | Plates morph into the site's stack picture: 4 9 2, top tag, "the only door", "bottom: waits longest", push 6, pop, peek, LIFO | |
| s05 | Watch it run | run (push-pop trace) | push 3, push 7, **predict pause** (7 or 3, 2.5 s gap), pop 7, peek 3, push 1, pop 1, pop 3, underflow; reads 7, 3, 1, 3, nothing | |
| s06 | Brackets on the pile | run (parentheses rule) + **signature** | `([)]`: the closer hits a square top, the whole pile shudders red, error ring, false. `([])`: pairs click green and lift away; valid | Tara: "But there are two openers and two closers. Why is it wrong?" |
| s07 | Slow vs smart | slow vs smart | `(((([[]]))))`: rub-out-and-restart 21 reads vs stack 12; 1,000 brackets: 125,250 vs 1,000; 1 step each, O(n) vs O(n²) | |
| s08 | The other tracks | other tracks | Daily Temperatures: 76 pops 72 and 75 (waited 1 and 4 days). Largest Rectangle: best area 10 | |
| s09 | Three traps | traps (dusk) | underflow → check empty; peek vs pop; `(()` leftover → false, valid = empty | Arjun: "What if I pop when the pile is already empty?" |
| s10 | Spot it | spot it | reach for a stack: Valid Parentheses, Min Stack, Daily Temperatures; not: queue, heap | |
| s11 | Your turn | recap + self-test + end card | 3 recap lines, Arrays card back; `{[()]}()` hangs over the pile through the pause (gap 2.2 s), then pushes/pops, true; "Step through it yourself" on Push & pop | Tara: "Let me try one! Is this string of brackets valid?" |

Self-review against `cinematic-lesson-film.md`: every arc beat present; 5 character lines, all questions or actions, all under
20 words; one predict pause on the trace's predict frame; mood afternoon → golden → dusk with lanterns; transitions: the kit's
dip only; signature planned in s06. Text sizes: labels ≥ 44 px, values ≥ 72 px, title 120 px.

## Files
- `storyboard.json`, `code/examples.py` → `code/examples.json` → `scenes/data.js`, `verified_facts.md`, `sources.md`.
- `scenes/world.js` (canteen, plates, satchel, `noLantern`), `scenes/stackpic.js` (the site's stack picture in 3D,
  `paperTile` so slabs never bloom, `shudder`), `scenes/s01..s11.js` + `.cues.json`.

## Voice notes
- Done (Gemini, Charon / Leda / Puck): s01a, s01b, s01c (slowed 0.86), s02a (old text; regenerates because it was reworded),
  s03a (slowed 0.82), s03b (227 wpm, still to fix). Diffs: s01a "presses control" heard "press ctrl" (fine); s02a
  "a count" heard "account" → reworded to "Now count how many boxes are full."

## Look-test notes (fixed)
White slabs bloomed (now warm paper, `paperTile`); coral awning removed (coral is a role colour); lanterns hidden in daylight
hands; diagrams moved in front of the shelter with stronger depth of field; s10 rebuilt as a DOM board (3D cards bloomed);
s01 top-slab highlight bug. Dark slabs lightened to #4A4540 for the grayscale test; recheck after the voice lands.

## Review (stand-in, 2026-12-09)
Boards: `../stand-in/keyframes/final-light/` and `final-dark/` (board, phone, gray); earlier rounds r1-*, r2-*, r3*-snap-light.
Fixed this pass: s06 opening camera started inside the stack picture (huge index labels, a post through the middle);
s07 slow-lane label now leaves when the lane empties, and the reads card no longer blanks between "a thousand" and 125,250;
s08 "76 arrives" collided with the track title (reframed); s10 "queue" chip overflowed its panel (44 px, nowrap,
"served in arrival order"); s11 self-test string bigger (0.62 scale, wider spacing, camera pulled back), the self-test card
moved bottom-right, the Arrays card sits beside Tara instead of hitting the top edge, and Tara's name tag no longer peeks
in at the bottom. Dark grayscale: subjects separate (slabs #4A4540 against the night); OK.

## Known flaws left
- s11: the hanging bracket string is still small on the phone board; the self-test card repeats it in large type.
- Light theme: the stack picture's left wall renders nearly black and can hide the top index label (4 or 5) behind it.
- Re-check every cue once the real voice lands (stand-in timings are evenly spread).
