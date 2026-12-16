# Tries cinematic film ("The Signpost Trail"): state

**Status:** Narration LOCKED (coordinator, after reviewing the light draft). Light theme only. The four visual fixes from the coordinator's review are in the stand-in build and checked with light stills. Waiting for the user's voice recordings. Finals are not rendered.
**Stand-in length:** 8:07 (487.1 s), 11 scenes, 32 beats; build shows 0 CUE WARNINGS, lint 0 errors.
**Waiting for voice:** all 32 beats are recorded by the user (no TTS in this run). Finals are NOT rendered and NOT published.
The narration is FINAL (locked by the coordinator after the light draft review). `python3 films/_kit3d/voice_scripts.py` is for the lead only.

## Storyboard (self-reviewed)
| # | Scene | Beat type | What happens | Speakers |
|---|---|---|---|---|
| s01 | Type car, get cardigan | cold open | Morning at the forest edge: Tara types c-a-r, phone suggests car, card, cardigan; 23-word dictionary row and a scan frame; hash crates scatter car 4, card 7, cardigan 2; the question. | N, Tara |
| s02 | What you need first | prereqs | Tool 1: the lantern tree (root, children, walk down). Tool 2: c-a-r-d tiles and the prefixes c, ca, car. Cards drop into Tara's satchel. | N |
| s03 | The signpost trail | idea | Arjun's signpost trail: lit roads c → a → t to cat; car shares c and a then turns at r; the ring on a post marks a word end; 'A trie is a tree of letters'. | N, Arjun |
| s04 | Name it: the trie | name it | Trail folds onto a Stage board: root, letters on edges, shared ca node, every node a prefix, double ring = end-of-word marker. | N |
| s05 | Watch it run: insert four words | watch it run | Insert track: cat, car, card, dog; nodes 4, 5, 6, 9; predict pause (reuse the c edge); 13 letters → 8 new nodes, 5 rode on shared roads. | N, Tara |
| s06 | The trail lights up | signature | SIGNATURE: dusk, 23 words, 52-node trail; c, a, r light up in 3 steps; amber bloom ripples through the 15 nodes beyond car; phone lists the 7 car words. | N, Arjun |
| s07 | Scan or walk | slow vs smart | Scan grid (23 of 23 checked) vs trie walk (3 steps +15 visited); more words: scan grows, walk stays 3; O(L). | N |
| s08 | The other tracks: autocomplete | other tracks | Autocomplete car: 3 steps, then 2 nodes, words car, card; hand-off to Word or just a prefix. | N |
| s09 | Three traps | traps | Search 'ca' without the ring says true (red), with the ring false (green), startsWith only the path; 26-slot arrays: 234 slots, 8 used; hash set crates, card one step. | N |
| s10 | Spot it | spot it | Dusk trail; reach-for-it (Implement Trie, Design Add and Search Words, Longest Common Prefix, autocomplete) vs not-this (exact words, a handful, little sharing). | N |
| s11 | Recap and your turn | recap + self-test + end | Night; recap lines and satchel; Tara's self-test (cat then car), held pause, nodes 1-5 appear; 5 nodes; end card 'Insert words'. | N, Tara |

Character lines: 5 (Tara s01b, s05e, s11b; Arjun s03b, s06c), all under 20 words. Signature: s06 (23-word trail, c-a-r lit in 3 steps, 15 nodes bloom beyond car).
Mood: morning (s01-s05) -> dusk (s06-s10) -> night (s11). Light theme only (no dark renders).


## Beats waiting for voice (32)
Every beat has a `delivery` note in storyboard.json. Record each as `films/_review/voice-scripts/inbox/tries/<beat>.wav`.
- `s01a` (narrator): Morning, at the edge of the forest. Tara is texting her cousin, and she types three letters: C, A, R. Before she can type a fourth, her phone offers car, card... and cardigan.
- `s01b` (Tara): How did it guess cardigan? I only typed three letters!
- `s01c` (narrator): Good question. A dictionary can hold hundreds of thousands of words. Checking each one would be a long scan, and it starts over with every letter she types. A hash map doesn't help much either: it files car, card and cardigan in unrelated buckets. So how does the phone find every car word... without scanning them all?
- `s02a` (narrator): Two tools first, and Tara already has both. Remember the lantern tree in the forest? A tree starts at one node, the root, and each node can have children below it. You reach any node by walking down from the root.
- `s02b` (narrator): And remember the letter tiles on the notice board? A word is a row of letters, read from the front. Its first few letters are called a prefix. So the letter C, then C-A, then car itself, are all prefixes of card.
- `s03a` (narrator): Now, a walk. Arjun has marked a hiking trail through the forest, with a signpost at every fork. Each road carries one letter. To reach cat, you take the C road, then the A road, then the T road.
- `s03b` (Arjun): Car is down here too, Tara. Same first two roads, then turn at the R sign!
- `s03c` (narrator): That's the trick. Words that begin the same way share the road for a while... and only then does it split. Cat, car and card all share the C and A roads. And this small ring on a post? It means a word ends right here.
- `s03d` (narrator): So a trie, said like try, is a tree of letters. Each word is a path from the root, and words that start the same share the same first stretch of path.
- `s04a` (narrator): Here's the same trail, drawn the way the lesson draws it. The trailhead becomes the root, with no letters yet. Each road becomes an edge, and the letter lives on the edge, not inside the node. Follow C, then A, and you reach a node shared by cat, car and card.
- `s04b` (narrator): Every node stands for one prefix, the letters on the path down to it. And the ring becomes a double ring: the end-of-word marker. It says a stored word ends here, not just the start of one. Car, card, cat and dog each carry one.
- `s05a` (narrator): Let's build that trie on the Stage, from nothing: cat, car, card and dog. We start with one node, the root. First word, cat. Is there an edge for C? No... so we create a node, and step down. The same for A, and for T. Then we mark the last node with a ring. One word in, four nodes.
- `s05b` (narrator): Next, car. Back to the root. Your turn: is there already an edge for C? Do we reuse it, or create it? Pause, and pick one.
- `s05c` (narrator): Reuse it. Cat already made that road. So car walks C and A without creating anything, and only R is new. Add the ring, and the trie has five nodes.
- `s05d` (narrator): Card reuses C, A and R, and adds one node, for D. Dog shares nothing, so it builds its own path: D, O, G. Thirteen letters typed... but only eight new nodes, because five letters rode on roads that already existed.
- `s05e` (Tara): So the more words share a start, the less there is to build!
- `s06a` (narrator): Dusk on the trail. Now give Tara's phone a bigger word list: twenty-three words, all on one trail. She types C... and one road lights up. A... and the next. R... and she's standing at car, after three steps.
- `s06b` (narrator): And here's the beautiful part. Every word that starts with car lives beyond this one signpost. Car itself, card, cardigan, cargo, carpet, carrot and cart. Seven words, all in one place... and she never looked at a single dog, bus or star.
- `s06c` (Arjun): Three steps to get there, however long the word list grows?
- `s06d` (narrator): Exactly. Reaching the prefix costs one step per letter, however many words are stored. Listing the matches then visits each node below it.
- `s07a` (narrator): Let's race. On the left, the scan asks every word: do you start with car? On the right, the trie walks C, A, R, then lists what's below. The scan checks all twenty-three words. The trie takes three steps... then visits the fifteen nodes below car.
- `s07b` (narrator): Add more words, and the scan grows with them. The walk to car stays three steps, because it depends only on the letters you type. That's O of L, where L is the length of the word. Insert and search cost the same: one node per letter.
- `s08a` (narrator): The Stage has two more tracks. Autocomplete follows C, A, R from the root, then walks everything below: car, and then card. Three steps, then two nodes visited. And the third track, Word or just a prefix, leads straight into our first trap.
- `s09a` (narrator): Trap one: forgetting the ring. Search for C-A in our trie. Both roads exist, so a careless search says yes, it's a word. But no word ends at C-A. Search must check the ring. Starts-with only needs the path.
- `s09b` (narrator): Trap two: memory. Every node carries its own children container. With an array of twenty-six slots, our nine nodes hold two hundred and thirty-four slots... and only eight are used. A trie saves space only when words really share their starts.
- `s09c` (narrator): Trap three: using a trie when a hash set is enough. If you only ever ask, is this exact word stored?, a hash set answers in one step on average, with far less memory.
- `s10a` (narrator): So when do you reach for a trie? When the question is, does any word start with this?, or, give me every word that does. Think Implement Trie, Design Add and Search Words, Longest Common Prefix... and any autocomplete box.
- `s10b` (narrator): Not when you only check exact words: that's a hash set's job. Not for a handful of words. And not when the words share almost nothing, and memory is tight.
- `s11a` (narrator): Night on the trail. Here's what Tara learned. Each word is a path of letters from the root. Words that start the same share the road, and a ring marks where a real word ends. Reaching any prefix costs one step per letter.
- `s11b` (Tara): My turn! Insert cat, then car, into an empty trie. How many nodes, counting the root?
- `s11c` (narrator): Pause the video, and count them.
- `s11d` (narrator): Five. The root, then C and A, shared by both words, then one node for T and one for R. Now step through it yourself, on the Insert words track.

## Review
- Snapshot rounds of every scene. The light draft `../stand-in/out/draft-light.mp4` and its board `../stand-in/keyframes/light-final/` were reviewed by the coordinator.
- Coordinator fixes made after the draft (visual only, checked with light stills):
  - s07: the word grid now has 3 columns with wider chips, so nothing overlaps and chip text is about 35 px; the trie is larger; the camera was reframed.
  - s08: the "node" pointer sits up and to the left of the node, so it no longer covers the edge tags.
  - s10: the first card is up within 0.3 s.
  - s11: cat's path (nodes 1 to 4) builds as Tara asks the question; r (node 5) waits for the answer.
- Also fixed: the s05 opening now shows the four word tiles straight away; the signs in s11 hide behind the self-test.
- Not re-rendered: the draft predates these fixes.
- Known minor flaws:
  - The s07 trie is still small.
  - In s11 the end card covers the tree.
  - The diagram scenes have no sky.

## Files
- `storyboard.json`; `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (asserts every number, re-checks the three traces)
- `scenes/world.js` (film-only: forest, signpost trail / trie diagram, Stage board, phone, crates, palette, HUD helpers)
- `scenes/s01.js`-`s11.js` + `*.cues.json`; `verified_facts.md`, `sources.md`
- Stand-in copy: `../stand-in/` (rebuilt by placeholder_voice.py; never publish from it). Drafts: `../stand-in/out/`. Boards: `../stand-in/keyframes/`.

## Finishing commands (in order, from the repo root)
```bash
python3 films/_kit3d/import_voice.py films/_lessons/tries/3d          # clean, transcribe, diff the recorded clips
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/tries/3d   # word timings; read every diff
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/tries/3d <beat> 0.9   # only beats flagged FAST (>170 wpm)
node films/_kit3d/build.mjs films/_lessons/tries/3d && (cd films/_lessons/tries/3d/video && npx hyperframes lint)   # 0 CUE WARNINGS, 0 errors
cd films/_lessons/tries/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4   # light only
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/tries/3d films/_lessons/tries/3d/out/light.mp4
node films/_kit3d/publish.mjs films/_lessons/tries/3d tries --track insert   # maps the dark slot to light
npm run validate
```
If a cue warns after the real words arrive, add the heard form to that cue's list in `scenes/<sid>.cues.json`
(numbers: the transcriber writes digits, e.g. "1023"; hyphenated stand-in forms like "twentythree" are already listed as alternatives).
