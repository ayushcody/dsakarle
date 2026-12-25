# Recursion cinematic film ("The Russian Dolls"): state

**Status:** storyboard, code, all 11 scenes and cues built; 5 review rounds in light and dark (r4 approved by the lead) on the stand-in (silent) voice. Narration is FINAL. Ready for the user's recordings.
**Stand-in length:** 7:60 (479.6 s), 11 scenes, 29 beats; build shows 0 CUE WARNINGS, lint 0 errors. Timing was trimmed without touching narration: scene tails (`_extra`) cut to about 1 s, and `gap_before` of -0.35 s on each scene's first beat and -0.25 s between beats (clips keep their own 0.12/0.20 s pads, so about 0.6 s of silence stays between lines), pause holds 1.8 s (s05c) and 1.6 s (s11d). Real voice length decides the final runtime.
**Waiting for voice:** all 29 beats (no TTS in this run). Finals are NOT rendered and NOT published.

## Storyboard
| # | Scene | Beat type | What happens | Speakers |
|---|---|---|---|---|
| s01 | How many dolls? | cold open | Fair day at Arjun's toy stall; a closed set of 4 nesting dolls; one at a time, no peeking; title card. | N, Arjun, Tara |
| s02 | What you need first | prereqs | Callback to Stacks: canteen plates become sticky notes (big job, smaller job, smallest job); the call stack. | N |
| s03 | Ask the smaller doll | idea + SIGNATURE | Self-similar dive into doll after doll down to the solid one; answers 1, 2, 3, 4 flow back up; click line. | N |
| s04 | Name it | name it | Dolls become the site's call tree fact(3) -> fact(2) -> fact(1); base case / recursive case; call stack column. | N |
| s05 | Watch it run | watch it run | Stage factorial fact(4), trace frames: notes pile to 4, predict pause on frame 6, returns 1, 2, 6, 24. | N |
| s06 | The maze and the string | backtracking | Subsets of [1,2,3] as a take/skip hedge maze; Tara's string is the path; choose, explore, unchoose; 8 groups. | N, Arjun |
| s07 | Slow vs smart | slow vs smart | Plain fib(5) 15 calls (repeats in red) vs memo 9 calls; fib(30) 2,692,537 vs 59. | N |
| s08 | The other tracks | other tracks | Size-limit maze (7 groups, cut branch), 4-Queens board, the memo notebook. | N |
| s09 | Three traps | traps | No base case (endless dive, note tower topples, ≈ 1,000 / RecursionError); nothing gets smaller; no unchoose. | N, Tara |
| s10 | Spot it | spot it | Reach for recursion: Subsets, Permutations, Fibonacci; not this: only a count with repeats -> DP; 100,000 deep -> a loop. | N |
| s11 | Your turn | recap + self-test + end | Recap lines, Stacks tool card, self-test fact(4) stack height -> 4 notes; end card Factorial: the call stack. | N, Tara |

Character lines: 5 (Arjun s01b, s06b; Tara s01c, s09a, s11b). Signature: s03 (the self-similar doll dive). Mood: bright fair day -> dusk (s09) -> evening lanterns (s11). Dark theme: a lit night fair (blue-night sky, lifted ground, warm lamp fill; set in `scenes/fair.js`).

## Beats waiting for voice (29)
Every beat has a `delivery` note in storyboard.json. Record each as `films/_review/voice-scripts/inbox/recursion/<beat>.wav`.
- `s01a` (narrator): It's fair day in the village, and Arjun is minding the toy stall. On the counter stands a set of painted Russian dolls, closed tight. The rule is simple: you may open one doll at a time, and you can't peek inside. So how do you count how many dolls are in the set?
- `s01b` (Arjun): Go on, Tara. Open them one at a time... and tell me how many there are.
- `s01c` (Tara): But I can't see inside! How do I count what I can't see?
- `s01d` (narrator): Hold on to that question. The answer is one of the most useful ideas in programming, and it's called recursion.
- `s02a` (narrator): First, one tool you already have. Remember the canteen plates? You could only touch the top plate: put one on, or take one off. That's a stack. Today the plates become sticky notes. Each time a job has to wait for a smaller job, a new note goes on top of the pile. When the top job is done, you tear its note off. Programmers call this pile the call stack.
- `s03a` (narrator): So Tara opens the big doll... and finds a smaller doll inside. Here's the trick: that smaller doll is the same puzzle. How many dolls are in this one? So she asks it the same question. She opens it... another doll. The same question, again... and again.
- `s03b` (narrator): At last she holds the tiniest doll, the one that doesn't open. It's the only doll that knows its answer without asking anybody. It says, just me... one.
- `s03c` (narrator): Now the answers flow back up. The doll around it says, one plus one, two. The next says, one plus two, three. And the big doll says, one plus three... four! Four dolls, and nobody ever looked at the whole set.
- `s03d` (narrator): That's the whole idea. Don't follow every doll in your head. Solve one small step, trust the smaller doll to answer, and make sure something stops.
- `s04a` (narrator): Let's give the pieces their real names. The doll that answers straight away is the base case: the smallest problem, solved with no more calls. Every other doll is the recursive case. It calls the same function on something smaller, and uses what comes back.
- `s04b` (narrator): Factorial multiplies a number by every number below it, so fact of three is three times fact of two. On the lesson page it's drawn as a call tree. Fact of three waits for fact of two, which waits for fact of one, the base case. And beside the tree is the call stack, with the newest call on top.
- `s05a` (narrator): Let's run the Stage's own example, fact of four. Four isn't one or less, so it isn't the base case. Fact of four calls fact of three, and a new note goes on the stack. Three isn't the base case either, so it calls fact of two. Then two calls fact of one. Now there are four notes on the stack.
- `s05b` (narrator): Pause. Fact of one was just called. Does it stop here, or call again?
- `s05c` (narrator): It stops. One is one or less, so this is the base case. It returns one, and its note comes off. Now the answers climb back. Fact of two returns two times one, which is two. Fact of three returns three times two, six. And fact of four returns four times six... twenty-four. The stack is empty, and that's the answer.
- `s06a` (narrator): Recursion can also explore choices. Say Tara wants every possible group of the numbers one, two and three. At each number there's a choice: take it, or skip it. It's like a maze at the fair, where every fork is a choice. And Tara holds a string, so she always knows the path she took.
- `s06b` (Arjun): Why wind the string back? Just start the whole maze again!
- `s06c` (narrator): Because she'd walk the same corridors again and again. Tara takes one, two and three, reaches the end, and saves a copy of her path. Then she winds the string back to the last fork... undoes that choice, and tries the other way. Choose, explore, unchoose. That's backtracking. Fork by fork, she finds all eight groups, right down to the empty one.
- `s07a` (narrator): Recursion can also waste work. Each Fibonacci number is the sum of the two before it, so fib of five is fib of four plus fib of three. Written plainly, every call makes two more calls. Count them: fifteen calls. And fib of three gets solved twice, fib of two, three times.
- `s07b` (narrator): Now give it a memo, a notebook of answers. The first time a value is solved, write it down. The next time, just read it. Same answer, five, in only nine calls. For fib of thirty, plain recursion makes nearly two point seven million calls. With the memo? Fifty-nine. Plain, the work explodes. With a memo, it grows in a straight line.
- `s08a` (narrator): There's more to step through on the Stage. In Subsets with a size limit, a full path can't take another number, so one, two, three is never built, and seven groups come back. N-Queens places four queens on a small board, backtracking whenever a row has no safe square. And Memoization replays the notebook trick, call by call.
- `s09a` (Tara): What if a doll never ends? Like, a doll inside a doll... forever?
- `s09b` (narrator): Then you've forgotten the base case. Every call makes another call, the stack grows and grows, and the program crashes. That's a stack overflow. Python stops at around a thousand calls by default. The fix is a base case, checked first.
- `s09c` (narrator): There's a sneakier version: a base case that's never reached. If counting a doll asks to count the very same doll, nothing gets smaller, and it's forever again. Every call must work on something smaller.
- `s09d` (narrator): And in backtracking, it's easy to forget to unchoose. If Tara never takes three back off the path, her next answer should be one, two, but it comes out as one, two, three again. Unchoose must undo exactly what choose did.
- `s10a` (narrator): So when should you reach for recursion? When a problem asks for all of something: all subsets, all permutations, every arrangement. Or when it holds a smaller copy of itself, like Fibonacci. But if you only need a count and the same small problems keep coming back, reach for dynamic programming. And if the calls could go a hundred thousand deep, use a loop.
- `s11a` (narrator): Here's what Tara learned today. A recursive function solves one small step, and calls itself on something smaller. The base case makes it stop. And every call that's waiting sits on the call stack, newest on top.
- `s11b` (Tara): Let me try! For fact of four, how tall does the stack get?
- `s11c` (narrator): Pause the video here, and count the notes.
- `s11d` (narrator): Four. Fact of four, three, two and one all wait on the stack at once, then come off one by one. Now step through it yourself, on the Factorial track.

## Review
- Look test: `../stand-in/keyframes/look-light/`, `look-dark/` (dark lifted to a lit night fair).
- Round 1: `keyframes/r0*-light`, `r0-dark`, `r1-light`, `r1-dark` (board, phone, gray). Fixed: doll halves fading together, stray rod, note tear, cue phrases, dark notes/queens/tiles, Arjun name pill, layout clipping in s04/s05/s07/s08/s09.
- Round 2 (narration locked): `keyframes/r2-light/`, `r2-dark/`. Fixed: pinned label sizes (s02/s06/s07/s08/s11), s01 opening camera, Arjun pill colliding with the rule line, s05 predict card, s07 counter placement, dark call-tree text (light ink on coloured boxes).
- Round 3: `keyframes/r3-light/`, `r3-dark/` (+ `r3b-dark`). Fixed: dark sticky-note text (dark ink on lamp-lit notes).
- Round 4 (lead notes): `keyframes/r4-light/`, `r4-dark/` (board, phone, gray). Fixed: s02 torn note stays in frame and the stack label clears the tool card; s05 both piles labelled (call tree / call stack, the stack in coral); trimmed to 8:00; shorter outer-doll fade in the s03/s09 dives (less ghosting); bigger s10 dolls.
- Round 5 (lead, r4 approved): s07 no longer opens on an empty stall; the fib(5) root box appears at 0.3 s with the question "fib(5) = fib(4) + fib(3)" beside it until the tree grows. Checked by snapshot in both themes: `keyframes/r5-light/`, `r5-dark/`. No new draft.
- Draft renders (queued through the shared lock from the frozen copy `../stand-in/video-r4`): `../stand-in/out/draft-light-r4.mp4`, `draft-dark-r4.mp4`. Boards of the drafts: `keyframes/r4v-light/`, `r4v-dark/` (board, phone, gray). After the drafts, the s02 torn note was pulled further in (checked by snapshot, `keyframes/r4c-light/`).
- Known: recheck cue timing once real clips are in.

## Files
- `storyboard.json`; `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (asserts every number, re-checks the traces)
- `scenes/fair.js` (film-only: fair set, stall, matryoshka dolls, sticky notes, call nodes, hedge maze, HUD helpers)
- `scenes/s01.js`-`s11.js` + `*.cues.json`; `verified_facts.md`, `sources.md`
- Stand-in copy: `../stand-in/` (rebuilt by placeholder_voice.py; never publish from it).

## Finishing commands (in order, from the repo root)
```bash
python3 films/_kit3d/import_voice.py films/_lessons/recursion/3d          # clean, transcribe, diff the recorded clips
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/recursion/3d   # word timings; read every diff
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/recursion/3d <beat> 0.9   # only beats flagged FAST
node films/_kit3d/build.mjs films/_lessons/recursion/3d && (cd films/_lessons/recursion/3d/video && npx hyperframes lint)   # 0 CUE WARNINGS, 0 errors
cd films/_lessons/recursion/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/recursion/3d films/_lessons/recursion/3d/out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/recursion/3d films/_lessons/recursion/3d/out/dark.mp4
node films/_kit3d/publish.mjs films/_lessons/recursion/3d recursion --track factorial
npm run validate
```
Then delete `films/_lessons/recursion/stand-in/` (including `video-r4`).
If a cue warns after the real words arrive, add the heard form to that cue's list in `scenes/<sid>.cues.json` (the transcriber writes digits, e.g. "24").

## Kit notes (no kit change made)
- The kit walker's name pill sits at its feet, so characters standing behind a counter need a film-side pill (done in s01).
- Dark-theme lighting is set film-side in `fair.js setup()`.
