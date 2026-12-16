# Binary Search Trees cinematic film ("Higher or Lower Doors"): state

**Status:** storyboard, code, all 11 scenes and cues built; review rounds done on the stand-in (silent) voice. **Narration is FINAL.** Light theme only (no dark renders). Ready for the user's recordings.
**Stand-in length:** 8:07 (487.1 s), 11 scenes, 34 beats; build shows 0 CUE WARNINGS, lint 0 errors.
**Waiting for voice:** all 34 beats are recorded by the user (no TTS in this run). Finals are NOT rendered and NOT published.

## Storyboard (self-reviewed)
| # | Scene | Beat type | What happens | Speakers |
|---|---|---|---|---|
| s01 | A book that never sits still | cold open | Morning at the village post office: name tiles in a sorted row, Divya slides in and 4 names shift; Tara's chain of cards; 9 flips to reach Hari; the question. | N, Tara |
| s02 | What you need first | prereqs | Tool 1: the lantern tree (root, left, right, subtree). Tool 2: 16 cards halve to 1. Cards drop into Tara's satchel. | N |
| s03 | Higher or lower doors | idea | Arjun's garden of 15 doors; Tara walks 8, 12, 10, 11; each answer swings a whole side shut (7, then 3 doors); 4 of 15. | N, Arjun |
| s04 | Name it: binary search tree | name it | Doors fold into node tiles; root 8, left/right subtree pads; the BST invariant; in-order read 1 3 6 8 10 14. | N |
| s05 | Watch it run: find 6 | watch it run | Stage search track, find 6: curr 8 → 3 → 6, nodes-possible gauge 9 → 5 → 3, predict pause (go left), found in 3 compares. | N, Tara |
| s06 | A thousand doors | signature | SIGNATURE: 1,023 lit doors, ten rows; searching 701 puts out half the garden at each door, 511 → … → 1 in 10 doors; one new door 1,024 hangs at the bottom. | N, Arjun |
| s07 | Three layouts, one race | slow vs smart | Three columns race at 1,023: sorted list (find 10 / add 1,023), chain (add 1 / find 1,023), tree (10 / 10); cost O(h), log n balanced, O(1) space. | N |
| s08 | The other tracks: insert and delete | other tracks | Insert 7 walks 8, 3, 6 and hangs as a new leaf; delete 3 borrows successor 4 (right once, then left). | N |
| s09 | Three traps | traps | Parent-only validation (range 5..6 fails 3); sorted input becomes a 5-level chain; cutting a two-child node drops a side. | N |
| s10 | Spot it | spot it | Reach-for-it cards (Search/Delete/Validate BST, next bigger value) vs not-this (sorted array, hash map, heap). | N |
| s11 | Recap and your turn | recap + self-test + end | Night in the garden; three recap lines with the satchel; Tara's self-test (find 13), held pause, 8 → 10 → 14 → 13 in 4; end card 'Search'. | N, Tara |

Character lines: 5 (Tara s01b, s05e, s11b; Arjun s03b, s06d), all under 20 words. Signature: s06 (1,023 lit doors, ten doors to 701).
Mood: morning (s01-s05) -> dusk (s06-s10) -> night (s11). (Light theme only; world.js still carries a lit dark palette if ever needed.)

## Beats waiting for voice (34)
Every beat has a `delivery` note in storyboard.json. Record each as `films/_review/voice-scripts/inbox/bst/<beat>.wav`.
- `s01a` (narrator): Morning at the village post office, and the phone book is a mess again. People move in, numbers change, and every name must stay in order. In a sorted list, finding a name is quick... but when Divya moves in, every name after her spot has to slide down. Four names, for one new neighbour.
- `s01b` (Tara): And if I keep them on a chain of cards instead, I have to flip through every single one!
- `s01c` (narrator): She's right. On a chain, adding is a link or two, but finding Hari, at the end, means flipping all nine cards. So here's the question... is there a layout that's quick at both jobs?
- `s02a` (narrator): Two tools first. Remember the lantern tree in the forest? A tree starts at one node, the root, and every node points to at most two children, a left and a right. A node with everything below it is a subtree.
- `s02b` (narrator): And remember Arjun's number game? Binary search looks at the middle of a sorted list, and drops the half that can't hold the answer. Sixteen, eight, four, two, one. Today, that halving gets built right into the tree.
- `s03a` (narrator): Deep in the forest, Arjun has built a garden of doors. Every door has a number, and behind it stand two more: smaller numbers to the left, bigger to the right. Fifteen doors in all... and somewhere in here is door eleven.
- `s03b` (Arjun): Higher or lower, Tara. Pick a door, and don't open them all!
- `s03c` (narrator): Tara starts at door eight. Eleven is bigger, so she goes right... and the whole left side swings shut. Seven doors, gone with one answer. At twelve, she goes left, and three more close. At ten, she goes right... and there's eleven. Four doors, out of fifteen.
- `s03d` (narrator): That's the whole idea. Every node asks: smaller, or bigger? And the answer rules out an entire subtree.
- `s04a` (narrator): This is a binary search tree. Each door becomes a node holding a value. At the top is the root, eight. Its left subtree holds only values below eight, and its right subtree, only values above eight.
- `s04b` (narrator): And that rule holds at every node, for its whole subtree, not just its two children. It's called the BST invariant. Here's a bonus... read the nodes from left to right, and you get one, three, six, eight, ten, fourteen. Sorted, for free.
- `s05a` (narrator): Let's run the Stage's search. Nine values, and we're looking for six. Curr starts at the root, eight, and all nine nodes are still possible. First compare: six, against eight.
- `s05b` (narrator): Your turn. Six is smaller than eight... so do we go left, or right? Pause, and pick one.
- `s05c` (narrator): Left. Everything right of eight is bigger, so ten, fourteen and thirteen are ruled out together. Curr moves to three, and nine possible nodes become five. Six is bigger than three, so this time, go right... and one, on the left, is ruled out. Three are still possible.
- `s05d` (narrator): Compare six with six. They're equal... found it, in three compares.
- `s05e` (Tara): Three compares, and I never even looked at most of the tree!
- `s06a` (narrator): Now, the real phone book. Picture one thousand and twenty-three doors, ten rows deep, every lantern lit. We're looking for entry seven hundred and one.
- `s06b` (narrator): Door five hundred and twelve. Bigger, so go right... and half the garden goes dark. Door seven hundred and sixty-eight. Smaller, so go left, and half of what's left goes dark too. Every answer puts out a whole branch.
- `s06c` (narrator): Five hundred and eleven doors still possible, then two hundred and fifty-five, a hundred and twenty-seven... all the way down to one. Door seven hundred and one, after only ten doors.
- `s06d` (Arjun): Ten doors out of a thousand? And adding someone is just one new door!
- `s06e` (narrator): Exactly. A new entry also walks about ten doors, then hangs one new door at the bottom. Nothing else moves. Quick to find, and quick to add.
- `s07a` (narrator): Let's race the three layouts, with one thousand and twenty-three entries. The sorted list finds in ten looks, but adding at the front slides all one thousand and twenty-three names. The chain adds with one link, but finding can take one thousand and twenty-three flips.
- `s07b` (narrator): The tree does both in about ten steps. Search, insert and delete each walk one path from the root, so the cost is the tree's height: O of h. While the tree stays balanced, that's about log n, with O of one extra space.
- `s08a` (narrator): The Stage has two more tracks. Insert walks just like search. Seven is smaller than eight, bigger than three, and bigger than six... and six has no right child. So seven hangs right there, as a new leaf. That's the only link that changes.
- `s08b` (narrator): Delete is trickier. Three has two children, one and six, and one parent link can't hold both. So three borrows its in-order successor, the next bigger value: right once, then left as far as you can... that's four. Four moves up into three's place, and the old four is cut away.
- `s09a` (narrator): Now, three traps. First, checking only the parent. Here, every child looks fine next to its parent. But three sits in the right subtree of five, so it must be bigger than five. Carry the allowed range down, here five to six... and three fails.
- `s09b` (narrator): Second, sorted input. Insert one, two, three, four, five, in order, and every value goes right. The tree becomes a chain, five levels deep, and finding five checks every node. Self-balancing trees, such as AVL and red-black trees, prevent this.
- `s09c` (narrator): Third, deleting a node with two children by simply cutting it out. One parent link can't hold both children, so a whole side falls off. Use the in-order successor instead.
- `s10a` (narrator): When do you reach for a binary search tree? When values keep arriving and leaving, and you still need them in order: Search in a BST, Delete Node in a BST, Validate Binary Search Tree, or the next bigger value.
- `s10b` (narrator): Not when the data never changes... a sorted array is simpler. Not when you only ask, is it in there? A hash map does that. And not when you only want the smallest. That's a heap's job.
- `s11a` (narrator): Night falls in the garden. Here's what Tara learned. Every node splits its values: smaller to the left, bigger to the right. Each compare closes a whole subtree. And search, insert and delete all walk one path, so a balanced tree stays quick.
- `s11b` (Tara): My turn to test you! In the Stage's tree, how many compares to find thirteen?
- `s11c` (narrator): Pause the video, and work it out.
- `s11d` (narrator): Four. Eight, then right to ten, right to fourteen, and left to thirteen. Now step through it yourself, on the Search track.

## Review
- Round 1: drafts `../stand-in/out/draft-light.mp4` (+ an early dark draft), boards `../stand-in/keyframes/r1-light/` and `r1-dark/` (board, phone, gray). Fixed: s06 deep-level cameras (empty ground), s05 vars card off-screen, s01 sign under the chain card, s07/s11 framing.
- Round 2 (narration frozen): stills `../stand-in/keyframes/r2-light/`.
- Round 3 (coordinator review of the light draft, visual fixes only): s06 the walk now reaches 701 (the last compare was missing, so the label stopped on 702 and "doors checked" on 9; now 701 and 10, matching code and narration); s06 opener card "1,023 doors, 10 rows deep" from 0.4 s; s09 first trap tree and card on screen within 1 s; s10 card from 0.3 s; s07 counters show "·" until their number is spoken; s05 tree shifted left so the key/curr card sits clear of 13/14. Stills `../stand-in/keyframes/r3-light-fix/`, `r3-light-fix2/`.
- Snapshot stills show the first ~1 s of s06 black (the 1,023-door scene compiling in the snapshot tool); the rendered draft draws it. Check this in the final render.
- Recheck cue timing once real clips are in (real pacing will differ from the 155 wpm stand-in).

## Files
- `storyboard.json`; `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (asserts every number, re-checks the three traces)
- `scenes/world.js` (film-only: garden, door trees, the 1,023-door garden, post office, palette, HUD helpers)
- `scenes/s01.js`-`s11.js` + `*.cues.json`; `verified_facts.md`, `sources.md`
- Stand-in copy: `../stand-in/` (rebuilt by placeholder_voice.py; never publish from it). Boards: `../stand-in/keyframes/`.

## Finishing commands (in order, from the repo root)
```bash
python3 films/_kit3d/import_voice.py films/_lessons/bst/3d          # clean, transcribe, diff the recorded clips
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/bst/3d   # word timings; read every diff
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/bst/3d <beat> 0.9   # only beats flagged FAST (>170 wpm)
node films/_kit3d/build.mjs films/_lessons/bst/3d && (cd films/_lessons/bst/3d/video && npx hyperframes lint)   # 0 CUE WARNINGS, 0 errors
cd films/_lessons/bst/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/bst/3d films/_lessons/bst/3d/out/light.mp4
node films/_kit3d/publish.mjs films/_lessons/bst/3d bst --track search   # light only; publish maps the dark slot to light
npm run validate
```
If a cue warns after the real words arrive, add the heard form to that cue's list in `scenes/<sid>.cues.json`
(numbers: the transcriber writes digits, e.g. "1023"; hyphenated stand-in forms like "twentythree" are already listed as alternatives).
