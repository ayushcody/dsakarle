# Queues cinematic lesson film ("The Ticket Counter & the Sushi Belt"): state

**Status:** in production (kit v2). See the bottom of this file for the latest status.

## Storyboard (Gate 1, self-reviewed)
| # | Scene | Beat (format) | What happens | Lines |
|---|---|---|---|---|
| s01 | Twenty jobs, one printer | 1 cold open | Fair week; 20 jobs in boxes 0-19; job 1 prints, 19 slide left (moves 19, red). Tara: "a lazier way?" Title *Queues*. | s01a, Tara s01b, s01c |
| s02 | What you need first | 2 opener | Lockers 0-5 (arrays film): jump to any box, front removal shifts (red) → "array" card. Canteen plates (stacks film): LIFO → "stack" card. Pile → line: oldest leaves, "first in, first out". | s02a |
| s03 | The ticket counter | 3 idea | Arjun's counter, bench seats 1-6, "Now serving seat 1"; person 1 leaves, nobody moves; Arjun flips to seat 2. Bench has an end; the sushi stall's 6-spot belt loops (after 5 comes 0); click: "Nobody moves. Only the markers do." | s03a, Arjun s03b, s03c |
| s04 | Front and back | 4 name it | Match-cut: belt straightens into the lesson's picture (8 3 _ 2 7 5, front 3, back 1); enqueue/dequeue; order path 3→4→5→0→1 "wrapped past the end". | s04a |
| s05 | Watch it run | 5 run (track `circular`) | Trace frames 0-10 with op / rule / size HUD; predict pause before enqueue 3; **signature**: row curls into the belt, camera rides behind back 5 → 0; enqueue 6 refused (full). Tara asks about one more. | s05a-c, Tara s05d, s05e |
| s06 | Slide or step | 6 slow vs smart | Two lanes, 20 jobs: slide 190 vs step 20; 1,000 jobs: 499,500 vs 1,000; O(n) vs O(1) per dequeue. | s06a |
| s07 | The other track | 7 other tracks | Window max (deque): 1 3 −1 −3 5 3 6 7, k 3 → 3 3 5 5 6 7. | s07a |
| s08 | Three easy mistakes | 8 traps | Full vs empty (same markers; size 0 / 6); forgetting % 6 (slot 6 doesn't exist); list.pop(0) vs deque.popleft(). | s08a, s08b |
| s09 | Spot a queue | 9 spot it | Cards sorted: reach for a queue / not this (stack, heap). | s09a |
| s10 | Dusk at the fair | 10 recap + self-test | Three lines + array/stack/queue cards; Tara's self-test on the full belt; held pause; 7 served, front 2, 6 → slot 1, back 1. | s10a, Tara s10b, s10c, s10d (gap 2.2 s) |
| s11 | Your turn | 11 end card | "Step through it yourself", on the stage: Circular queue. | s11a |

Character lines: 4 (Tara ×3, Arjun ×1), all under 20 words, none a definition. Signature: s05c. Mood: afternoon → golden hour (s05-s09) → dusk lanterns (s10-s11).
Self-review against `cinematic-lesson-film.md`: hook shown in the first second and left open; one prerequisite tool per prereq
(arrays) plus stacks as the contrast; metaphor and click from `mentalModel`; the picture uses the lesson page's exact words
(line, front, back, enqueue, dequeue); predict pause on a trace predict frame (frame 8, where-back-goes); every number from code;
traps shown failing then fixed; self-test has a held gap; ends on the Stage track name.

## Status (2026-12-09): built with a stand-in voice and reviewed; waiting for the user's recordings
- No TTS was run for the remaining beats (by plan). The film runs end to end on a stand-in voice
  (`films/_lessons/queues/stand-in/`: 8 real clips plus 15 timed silent clips at 155 wpm). 11 scenes, 23 beats, 7:22.
  Build: 0 CUE WARNINGS; lint: 0 errors, 0 warnings.
- Real clips kept (in `audio/`): s01a, s01b, s01c, s02a, s03a, s03b, s03c, s04a. `slow_clip` is already done on s01a (153 wpm),
  s03a (154), s03c (156) and s04a (157).
- Script for s05a-s11a polished for delivery (one-breath sentences, numbers spelled out, ellipses/dashes for pauses) and every
  beat has a `delivery` note in `storyboard.json` (Tara curious and excited; Arjun steady and playful; say "deque" as "deck").
- Review: three board rounds in light and dark from the stand-in drafts. Boards are kept in `keyframes/r1-*`, `r2-*`, `r3-*`
  (copies; `placeholder_voice.py` wipes `stand-in/`). Round 2 fixed: HUD cards covering the flag pills (s04 card to the bottom,
  s05 cards to the top edge with lower flags, s06 counter higher, s07 stage card bottom-right, s10 question/answer top-right,
  s11 flags fade under the end card), s03 bench now leaves with the villagers, s09 ring moved right of the card column,
  s10 recap framing lowered so line 2 clears the front pill.
- Dark-theme black frames (s01, s02 lockers, s06, s10 recap) came from a kit bug: `_kit3d/lib.js` `card().set` passes
  `s.color` through `dim()`, which in dark returns the raw string, so `Color.copy(string)` makes a NaN colour that bloom
  smears into a black screen. Worked around here (kit untouched) with `col()` in `scenes/fair.js` (cached THREE.Color).
  (The kit's `card()` has since been fixed upstream; `col()` is now redundant but harmless.)
- Round 3 (`keyframes/r3-*`): light and dark both clean. Left: s06 job sheets in dark are low contrast on the dark pads
  (still readable as a lane); the s09 ring was nudged down/left after round 3 so the "heap" card clears the front pill
  (built and linted, not yet re-rendered); the final render will confirm it.
- Round 4 (`keyframes/r4-*`), from the coordinator's visual notes: dark ground lifted to a lit warm tone plus a warm
  hemisphere fill (in `fair()`, so every scene); slot/ring/bench indices pinned at 52-56 px minimum; s06 job sheets light
  paper in dark; s03 ring shots lowered so the fair stands behind the belt; s09 ring moved back and left (fully in frame,
  pills clear of the "not this" cards).
- Code, facts, sources: done (`code/examples.py` asserts every Stage frame against trace.json).

### Beats waiting for voice (15)
s05a, s05b, s05c, s05d (Tara), s05e, s06a, s07a, s08a, s08b, s09a, s10a, s10b (Tara), s10c, s10d, s11a.
Scripts for the recording are in `films/_review/voice-scripts/`; drop the WAVs in `films/_review/voice-scripts/inbox/queues/`.

### Finishing commands, in order (run from the repo root)
```bash
# 1. import, clean and gate the user's recordings
python3 films/_kit3d/import_voice.py films/_lessons/queues/3d
# 2. word timings
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/queues/3d
# 3. only for clips flagged over 170 wpm
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/queues/3d <beat>
# 4. build the real film (must show 0 CUE WARNINGS), then lint (0 errors)
node films/_kit3d/build.mjs films/_lessons/queues/3d
(cd films/_lessons/queues/3d/video && npx hyperframes lint)
# 5. final renders through the shared lock
cd films/_lessons/queues/3d/video
export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd -
# 6. QA both themes
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/queues/3d out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/queues/3d out/dark.mp4
# 7. publish
node films/_kit3d/publish.mjs films/_lessons/queues/3d queues --track circular
# 8. validate
npm run validate
```
If `npx hyperframes` fails with "No matching version", `video/node_modules` is a symlink to the npx cache
(`~/.npm/_npx/702923228c2ce1e6/node_modules`, hyperframes 0.10.22); recreate it the same way.
