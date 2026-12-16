# Binary Search cinematic film ("Guess My Number"): state

**Status:** storyboard, code, all 11 scenes and cues built; 2 review rounds done in light and dark on the stand-in (silent) voice. Ready for the user's recordings.
**Stand-in length:** 7:41 (461.2 s), 11 scenes, 32 beats; build shows 0 CUE WARNINGS, lint 0 errors.
**Waiting for voice:** all 32 beats are recorded by the user (no TTS in this run). Finals are NOT rendered and NOT published.

## Storyboard (Gate 1, self-reviewed)
| # | Scene | Beat type | What happens | Speakers |
|---|---|---|---|---|
| s01 | Guess my number | cold open | Dusk at the valley station; the departure board flips to 1 - 100; Arjun and Tara on the bench; the question unanswered. | N, Tara, Arjun |
| s02 | What you need first | prereqs | Tool 1: the locker row (callback to Arrays), a jump to the middle box. Tool 2: a staircase of sorted numbers; one step too low greys every step to its left. Cards drop into Tara's satchel. | N |
| s03 | Open it in the middle | idea | The station bookstall: Tara opens a fat dictionary in the middle (magnet), the front half flips away; again and again; the click line lands. | N |
| s04 | Name it: binary search | name it | The board's numbers drop into nine sorted tiles, nums; lo, hi and mid markers; the coral range frame; the lesson page's picture with its callouts. | N |
| s05 | Watch it run: find 23 | watch it run | The Stage's Find track, trace frames 0-9: mid 4 (16 < 23), predict pause, lo = 5, mid 6 (38 > 23), hi = 5, mid 5 found; candidates 9 -> 4 -> 1. | N, Tara |
| s06 | Seven questions | signature (the hook answered) | SIGNATURE: the 100 number cards lift off the board into the dusk air; each answer folds the dead half over like paper and drops it; the rest spreads out bigger; 7 folds to 78. | N, Arjun |
| s07 | One by one vs halving | slow vs smart | Two lanes: Arjun's one-by-one counter vs Tara's halving counter, for 100, 1,000 and 1,000,000; then O(log n) and O(1) in plain words. | N |
| s08 | The other track: first position | other tracks | The Boundary track: 1 3 5 5 5 8 12 15 20, target 5; a no/no/yes... strip under the row; hi = mid keeps mid; lo and hi meet at index 2. | N |
| s09 | Three traps | traps | Each trap fails in error red, then is fixed in found green: unsorted list (not found), lo = mid (stuck forever), (lo + hi) / 2 overflow (negative). | N |
| s10 | Spot it | spot it | Problem cards sort into 'reach for it' (Binary Search, Search Insert Position, Koko Eating Bananas) and 'not this' (unsorted, one lookup; a test that flips back and forth; a linked list). | N |
| s11 | Recap and your turn | recap + self-test + end | Night falls and the train's headlamp sweeps in; three recap lines with the two tool cards; Tara's self-test (1,000 numbers), held pause, 1000 -> ... -> 1 in 10 halvings; end card 'Find a value'. | N, Tara |

Character lines: 5 (Arjun s01b, s06c; Tara s01c, s05e, s11b), all under 20 words. Signature: s06 (100 cards fold in half seven times to 78).
Mood: late golden afternoon (s01-s05) -> dusk (s06-s10) -> the train arrives (s11). Dark theme: night with lanterns.

## Beats waiting for voice (32)
Every beat has a `delivery` note in storyboard.json. Record each as `films/_review/voice-scripts/inbox/binary-search/<beat>.wav`.
- `s01a` (narrator): The evening train is late, and the departure board has nothing new to say. So Arjun starts a game. He's thinking of a number from one to a hundred... and Tara may only ask yes-or-no questions.
- `s01b` (Arjun): Something like, is it more than fifty? So, how few questions do you need to be sure?
- `s01c` (Tara): Is it one? Is it two? Is it three... That could take a hundred questions!
- `s01d` (narrator): It could. If Arjun picked a hundred, that's a hundred questions. There's a far faster way, and by the end, you'll know exactly how many questions it needs.
- `s02a` (narrator): Before the game, two tools. First, an array. Remember the locker corridor? Same-size boxes, side by side, numbered from zero... and you can jump to any box in one step. Today, we'll keep jumping straight to the middle.
- `s02b` (narrator): Second, sorted order: smallest to largest, from left to right, like a staircase that only climbs. So if one step is too low... every step to its left is too low as well.
- `s03a` (narrator): At the bookstall, Tara looks up 'monkey' in a fat paper dictionary. She doesn't start at page one. She opens it right in the middle... and lands on 'magnet'. 'Monkey' comes after 'magnet', so the whole front half is out.
- `s03b` (narrator): Then she opens the middle of what's left, and again, and again. Each peek throws away half, so even a huge dictionary takes only a few peeks.
- `s03c` (narrator): That's the whole idea. Look at the middle. Because the list is sorted, that one look tells you which half can't hold your target... so you throw that half away.
- `s04a` (narrator): This is called binary search. Let's put nine sorted numbers in an array called nums: two, five, eight, twelve, sixteen, twenty-three, thirty-eight, fifty-six and seventy-two.
- `s04b` (narrator): Two markers hold the range where the target could still be: lo on the left edge, hi on the right. Mid is the one box we check, in the middle. Everything outside lo and hi is ruled out. That promise, true every round, is called the invariant.
- `s05a` (narrator): Let's find twenty-three. At the start, nothing is ruled out, so lo is zero and hi is eight. The middle is lo, plus hi minus lo, over two. That's index four, which holds sixteen. And sixteen is smaller than twenty-three.
- `s05b` (narrator): Now you try. Where can twenty-three still be... in the left half, or the right half? Pause, and pick one.
- `s05c` (narrator): The right half. The list is sorted, so everything left of sixteen is even smaller. Drop it. Lo jumps to mid plus one, index five, and nine candidates become four. The new middle is index six, holding thirty-eight. That's too big, so this time the right half goes. Hi becomes mid minus one... index five.
- `s05d` (narrator): Now lo and hi meet, and one candidate is left. Mid is five, it holds twenty-three, and twenty-three equals twenty-three. Found it, at index five, in three looks.
- `s05e` (Tara): Only three looks? Checking from the left would have taken six!
- `s06a` (narrator): Back to Arjun's game. Tara lifts all one hundred numbers into the air, and asks about the middle. Is it more than fifty? Yes. Half the cards fold away. More than seventy-five? Yes. Fold. More than eighty-eight? No. Fold again.
- `s06b` (narrator): More than eighty-two? No. More than seventy-nine? No. More than seventy-seven? Yes. And more than seventy-eight? No. One card is left.
- `s06c` (Arjun): Seventy-eight! You got it in seven questions.
- `s06d` (narrator): A hundred, fifty, twenty-five, thirteen, seven, four, two, one. That's seven halvings, so seven questions are always enough for a hundred numbers, whatever Arjun picks.
- `s07a` (narrator): Now let's race. Arjun checks the numbers one by one, and Tara halves. For a hundred numbers, one by one can take a hundred checks, while halving takes seven. For a thousand, it's a thousand checks against just ten. And for a million... a million checks, against only twenty.
- `s07b` (narrator): Each look halves what's left, so doubling the list adds only one more look. That's logarithmic time: O of log n. And it only remembers lo, hi and mid, so the extra space is O of one.
- `s08a` (narrator): The Stage has a second track. It finds a boundary: the first position whose number is at least the target. Here, the first five sits at index two, even with three fives in a row. The trick is to keep mid when it's big enough... because mid itself might be the answer.
- `s09a` (narrator): Now, three traps. First, an unsorted list. Binary search trusts the order, so here it sees sixteen in the middle, drops the left half, the half that holds twenty-three, and says not found. Sort first, or don't binary search.
- `s09b` (narrator): Second, a loop that never ends. In a boundary search, write lo equals mid instead of mid plus one, and when lo and hi sit side by side, mid lands on lo... and lo never moves. Write mid plus one.
- `s09c` (narrator): Third, the middle itself. In Java or C plus plus, lo plus hi can pass the biggest int, about two point one billion, and Java wraps it round to a negative number. Lo, plus hi minus lo, over two, never overflows.
- `s10a` (narrator): So when do you reach for binary search? When the data is sorted and you need a value, or the spot where one belongs, like Search Insert Position. Or when you want the smallest answer that works, and the test flips only once, from no to yes, like Koko Eating Bananas.
- `s10b` (narrator): Not when the data is unsorted and you look only once, because a plain scan is cheaper. Not when the test flips back and forth. And not on a linked list... you can't jump to its middle.
- `s11a` (narrator): The train pulls in at last. Here's what Tara learned. Look at the middle. Use the sorted order to throw away the half that can't hold your target. And repeat, so a hundred numbers take seven looks, and a million take twenty.
- `s11b` (Tara): My turn to test you! A thousand sorted numbers. At most, how many looks?
- `s11c` (narrator): Pause the video, and work it out.
- `s11d` (narrator): Ten. A thousand halves to five hundred, two hundred and fifty, and on down to one, in ten steps, because two to the power of ten is one thousand and twenty-four. Now step through it yourself, on the Find a value track.

## Review
- Round 1: `keyframes/r1-light/{board,phone,gray}.jpg` + dark snapshots. Fixed: cropped rows (higher/further cameras), white-blooming book (paper texture), dark tiles too dark (cream tiles, dark labels), s09 elements leaking across its three traps.
- Round 2: `keyframes/r2-light/` and `keyframes/r2-dark/` (board, phone, gray). Fixed after: s07 departure-board "100" peeking behind the ONE BY ONE card (board now reads ONE BY ONE VS HALVING); s09 lo = mid row cropped on the right (wider camera). Both checked by snapshot on the rebuilt stand-in.
- Round 3 (lead review, narration locked, visual fixes only): s06 folding cards keep their numbers while they fold (no blank cards); s09 sort now sinks, slides under the platform and rises in order (no tiles cross); lo/hi arrows sit further in front of the row so they clear the index labels. Boards: `keyframes/r3-light/` and `keyframes/r3-dark/`.
- Drafts: `../stand-in/out/draft-light.mp4`, `draft-dark.mp4` (round 3).
- Recheck cue timing once real clips are in (real pacing will differ from the 155 wpm stand-in).

## Files
- `storyboard.json`; `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (asserts every number, re-checks both traces)
- `scenes/world.js` (film-only: station, train, array row with lo/hi/mid/window, the signature deck, HUD helpers)
- `scenes/s01.js`-`s11.js` + `*.cues.json`; `verified_facts.md`, `sources.md`
- Stand-in copy: `../stand-in/` (rebuilt by placeholder_voice.py; never publish from it). Boards: `keyframes/`.

## Finishing commands (in order, from the repo root)
```bash
python3 films/_kit3d/import_voice.py films/_lessons/binary-search/3d          # clean, transcribe, diff the recorded clips
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/binary-search/3d   # word timings; read every diff
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/binary-search/3d <beat> 0.9   # only beats flagged FAST (>170 wpm)
node films/_kit3d/build.mjs films/_lessons/binary-search/3d && (cd films/_lessons/binary-search/3d/video && npx hyperframes lint)   # 0 CUE WARNINGS, 0 errors
cd films/_lessons/binary-search/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/binary-search/3d films/_lessons/binary-search/3d/out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/binary-search/3d films/_lessons/binary-search/3d/out/dark.mp4
node films/_kit3d/publish.mjs films/_lessons/binary-search/3d binary-search --track find
npm run validate
```
If a cue warns after the real words arrive, add the heard form to that cue's list in `scenes/<sid>.cues.json`
(numbers: the transcriber writes digits, e.g. "23"; the cue lists already carry both forms where it matters).
