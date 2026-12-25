# Trees: "The Family Tree in the Forest" (cinematic lesson film)

## Status

- **Stage:** r3 APPROVED by the coordinator; waiting for the user's voice. The narration is FINAL (locked when review round 2 began). Finals have not been rendered or published.
- Stand-in (silent, 155 wpm): 11 scenes, 33 beats, 480.9 s (8:01), 1,097 words. Build gives 0 CUE WARNINGS; `hyperframes lint` gives 0 errors and 0 warnings.
- Draft renders: `../stand-in/out/draft-dark.mp4` is done (made before the s11 Tara fix). `../stand-in/out/draft-light.mp4` was queued behind the render-films lock, so round 2 in light was reviewed from `hyperframes snapshot` stills of the current build.
- main_track: `dfs`. Signature scene: s06 (lanterns lit level by level).

## Storyboard

| scene | title | beat (what it teaches) | visual | beats |
|---|---|---|---|---|
| s01 | Call them row by row | cold open | Dusk in the forest clearing on lantern-festival night. The crew stands in a loose crowd under the giant old tree; Tara holds a clipboard and can see only the festival head. Unlit paper lanterns hang in the branches. The question stays open under the title. | s01a, s01b (Tara), s01c |
| s02 | What you need first | prereqs | Tool 1: the nesting dolls (callback to Recursion): each doll opens to a smaller one, the smallest says 1 and the answers flow back up. Tool 2: the ticket counter line (callback to Queues): join at the back, leave from the front. Each tool card drops into Tara's satchel. | s02a, s02b |
| s03 | A tree, upside down | idea | The giant tree's crew becomes a family tree hung upside down on ropes: Grandma's lantern at the top, two below, theirs below. Arjun flips a small paper tree over in his hands. Then Tara holds only the top rope; she walks down left or right one step at a time. The click line lands; each branch's top glows as the root of its own smaller tree. | s03a, s03b (Arjun), s03c |
| s04 | Name it: a binary tree | name it | The lanterns morph into the site's picture: nodes 3, 9, 20, 15, 7 with links; pills for root, left and right child, 'parent of 15 and 7', leaf, null children shown as small grey stubs; the subtree under 20 gets a coral outline. | s04a, s04b |
| s05 | Watch it run: depth first | watch it run | The Stage's depth-first track, pre-order preset 7, 2, 9, 5, 1, null, 4 (data/dfs/trace.json). Coral focus ring on the current node, a call-stack column of sticky notes on the right, the output row of six cells at the bottom. Predict pause on trace frame 8 (output 7, 2, 5). The right side fast-forwards; the answer row lights green. | s05a, s05b, s05c, s05d, s05e, s05f (Tara) |
| s06 | Lanterns, level by level | signature (the hook answered) | SIGNATURE: night falls. The crew tree is the level preset 3, 9, 20, null, null, 15, 7 (data/level/trace.json), hung with paper lanterns. Tara keeps a waiting line of lantern tags on a bench (the queue, front and back). Each level's lanterns light together in a ring of warm light as it is served: 3; then 9 and 20; then 15 and 7. Rows read out as three lit rings. | s06a, s06b, s06c, s06d, s06e (Arjun) |
| s07 | What it costs | slow vs smart | Two trees side by side: a bushy balanced one and a single long chain. Visit counter (every node once). Then the call stack grows as a column of sticky notes: 10 notes for the balanced tree of 1,023 nodes, a tower that runs off the top for the chain of 1,023. O(n) time, O(h) space; the queue holds one row (O(width)). | s07a, s07b |
| s08 | The other track: maximum depth | other tracks | The Stage's Maximum depth track on 3, 9, 20, 15, 7 (data/depth/trace.json): each leaf shows 0 and 0 coming up from its null stubs and returns 1; 20 returns 2; the root returns 3. Formula docked at the bottom: 1 + max(left, right). | s08a |
| s09 | Three traps | traps | Trap 1: no null check: the walk writes 3 and 9, then steps into 9's empty left and crashes (error red); fixed by the null check line first (found green). Trap 2: the write line in the wrong place gives 9, 3, 15, 20, 7 instead of pre-order 3, 9, 20, 15, 7. Trap 3: a chain of 5,000 nodes passes Python's limit of 1,000 calls: RecursionError; fixed with your own stack. | s09a, s09b, s09c |
| s10 | Spot it | spot it | Problem cards sort into 'reach for it' (Maximum Depth of Binary Tree, Binary Tree Level Order Traversal, Invert Binary Tree) and 'not this' (kept sorted for fast lookup: a search tree; always the smallest next: a heap; things that loop back: a graph with a visited set). | s10a, s10b |
| s11 | Recap and your turn | recap + self-test + end | Night; every lantern in the tree is lit. Three recap lines with the two tool cards (Recursion, Queue). Tara's self-test: a chain of five nodes, each with only a left child; held pause; the stack of five sticky notes builds. End card 'Your turn' with the Depth-first track named. | s11a, s11b (Tara), s11c, s11d |

Character lines: s01b Tara, s03b Arjun, s05f Tara, s06e Arjun, s11b Tara. Every other beat is the narrator (Charon).
Mood arc: golden dusk (s01–s05), blue evening as the lanterns light (s06), lantern-lit night (s07–s11). Dark theme: a blue moonlit night with every set lit by lanterns and the ground mid-dark (see `scenes/world.js` moodOf).

## Beats waiting for voice (33)

Record each as `films/_review/voice-scripts/inbox/trees/<beat>.wav`.

- **s01a** (narrator): Tonight is the lantern festival in the forest, and Tara must call the crew up for the photo, row by row: the festival head, then her helpers, then theirs. But nobody holds the whole chart. Each person knows only who reports to them... at most two people.  
  _delivery:_ Warm storyteller, unhurried; a little lift on 'row by row', slow down on 'nobody holds the whole chart', a short pause before 'at most two people'.
- **s01b** (Tara): I only know the head! How do I reach everyone, one row at a time?  
  _delivery:_ Curious and a bit worried, quick; stress 'only' and 'one row', rising at the end.
- **s01c** (narrator): Hold on to that question. By the time the lanterns are lit, you'll know exactly how she does it.  
  _delivery:_ Warm and encouraging, a gentle promise; small pause after 'question', smile on 'lanterns are lit'.
- **s02a** (narrator): Before the festival, two tools. First, recursion. Remember the nesting dolls? Each doll asks the same question of the smaller doll inside. The smallest answers straight away... and the answers flow back up.  
  _delivery:_ Friendly teacher; light on 'two tools', stress 'same question', a thinking pause before 'and the answers flow back up'.
- **s02b** (narrator): Second, a queue. Remember the ticket counter? You join at the back, and you're served from the front. Whoever has waited longest goes next: first in, first out.  
  _delivery:_ Brisk and clear; stress 'back' and 'front', slow and even on 'first in, first out'.
- **s03a** (narrator): Picture a family tree, drawn upside down: Grandma at the top, her children under her, and their children under them. Computer scientists draw every tree this way, with the root at the top... and the leaves at the bottom.  
  _delivery:_ Calm, painting a picture; a small pause after 'upside down', amused on 'the root at the top', a beat before 'and the leaves'.
- **s03b** (Arjun): So it's a real tree, flipped over. The root's up in the sky now!  
  _delivery:_ Playful, steady, pleased with the joke; stress 'flipped', grin on 'up in the sky'.
- **s03c** (narrator): Exactly. And you hold only the root. To reach anyone else, you walk down from it, left or right, one step at a time. Now, here's the key... every node is the root of its own smaller tree. So a question about the whole tree is the same question, asked of its left child and its right child.  
  _delivery:_ Warm, then slower and weightier from 'here's the key'; pause at the ellipsis, stress 'every node' and 'same question'.
- **s04a** (narrator): This picture is called a binary tree. Each circle is a node, holding a value. Three is the root: it has no parent. Every node has a left child and a right child... at most two. Twenty is the parent of fifteen and seven.  
  _delivery:_ Clear and steady, naming things one by one; stress 'binary', 'root', 'at most two'; small pause before 'at most two'.
- **s04b** (narrator): A node with no children, like fifteen, is a leaf. Both its left and its right are null: empty. And twenty, with everything below it, is a subtree, a whole tree of its own.  
  _delivery:_ Gentle and precise; stress 'leaf' and 'null', a light turn on 'a whole tree of its own'.
- **s05a** (narrator): Let's walk a tree, depth first. Its root is seven. The rule is pre-order: write a node down the moment you arrive, then go left, then go right. So we call the function on seven, and write seven. The call stack is one deep.  
  _delivery:_ Steady, walking through it; stress 'pre-order' and 'the moment you arrive', even pace on 'then go left, then go right'.
- **s05b** (narrator): Go left, to two, and write it. Left again, to five, and write it. The stack is three deep now. Five's left child is null, so that call returns at once. Its right is null too. Five is finished, so we pop back up to two.  
  _delivery:_ Brisk, rhythmic, like footsteps; stress 'null', and a small drop on 'pop back up to two'.
- **s05c** (narrator): Now you try. The output so far is seven, two, five. Which node gets written next? Pause, and pick one.  
  _delivery:_ Playful challenge; slow and clear on 'seven, two, five', inviting pause before 'Pause, and pick one'.
- **s05d** (narrator): One. Two's left side is done, so it goes right, to one, and writes it. One has two null children, so it returns, and two is finished as well. Back at seven, the stack is one deep again.  
  _delivery:_ Pleased reveal on 'One', then calm and clear; stress 'right', a settling tone on 'one deep again'.
- **s05e** (narrator): The right side works the same way: nine, then its only child, four. The output is seven, two, five, one, nine, four... and the stack is empty.  
  _delivery:_ Lighter and quicker, wrapping up; read the six numbers evenly, a satisfied pause before 'and the stack is empty'.
- **s05f** (Tara): It went all the way down the left before it ever touched nine!  
  _delivery:_ Excited realisation, genuinely surprised; stress 'all the way down', rising on 'nine'.
- **s06a** (narrator): Now, back to Tara's question. Depth first dives down one branch, so it can't give her rows. For rows, she needs a waiting line... a queue. She puts the festival head, three, into the line.  
  _delivery:_ Warm, returning to the story; stress 'can't', a small pause before 'a queue', gentle on 'three'.
- **s06b** (narrator): Each round, she counts who's waiting: that's the whole row. Size is one. She takes three off the front, lights its lantern, and puts its children, nine and twenty, at the back.  
  _delivery:_ Clear and steady; stress 'counts' and 'whole row', even rhythm through 'takes, lights, puts'.
- **s06c** (narrator): Now size is two. Nine comes off: a leaf, so nobody new joins. Twenty comes off, and fifteen and seven join the back. Two lanterns glow together... and the second row is lit.  
  _delivery:_ Building wonder; quick on the moves, then slow and soft on 'Two lanterns glow together', pause at the ellipsis.
- **s06d** (narrator): Size is two again: fifteen, then seven. The line is empty, and the whole tree is lit, row by row. Three. Nine and twenty. Fifteen and seven.  
  _delivery:_ Quiet triumph; slow down for the three rows, with a clear pause after each one.
- **s06e** (Arjun): And nobody from the third row sneaked in early. Neat!  
  _delivery:_ Playful and impressed, steady; grin on 'sneaked in early', bright on 'Neat'.
- **s07a** (narrator): How much work was that? Every node is entered once and written once. Six nodes, six visits. A thousand nodes, a thousand visits. That's linear time: O of n.  
  _delivery:_ Matter-of-fact and friendly; stress 'once', even on the pairs, a short pause before 'O of n'.
- **s07b** (narrator): The memory is the call stack, and it's only as deep as the tree is tall. A balanced tree of one thousand and twenty-three nodes is just ten levels tall. In one long chain, the same nodes are one thousand and twenty-three tall. That's O of h space. Level order's queue holds one row instead.  
  _delivery:_ Thoughtful, with contrast; stress 'ten', a pause at the ellipsis, then weight on 'one thousand and twenty-three tall'; lighter on the last sentence.
- **s08a** (narrator): The Stage has one more track: maximum depth. Each node asks its two children how deep they go, takes the deeper answer, and adds one. A leaf hears zero and zero, so it says one. Twenty hears one and one, and says two. And the root says three.  
  _delivery:_ Clear and a little playful, like a call and response; stress 'deeper' and 'adds one', even pace on the three answers.
- **s09a** (narrator): Now, three traps. First, forgetting the null check. This walk writes three, then nine... then steps into nine's empty left child, and asks it for a value. There's nothing there, so it crashes. Start every tree function with: if the node is null, return.  
  _delivery:_ Serious but warm; a little dread at the ellipsis, stress 'crashes', then confident and clear on the fix.
- **s09b** (narrator): Second, mixing up the orders. Pre-order writes a node before its children: three, nine, twenty, fifteen, seven. Move that one write line between the two calls, and you get in-order: nine, three, fifteen, twenty, seven. Same tree, a different list.  
  _delivery:_ Careful, comparing; read each list evenly, stress 'one write line', a turn on 'a different list'.
- **s09c** (narrator): Third, a very tall tree. Python stops at about a thousand nested calls, so a chain of five thousand nodes raises a RecursionError. For trees that tall, keep your own stack and use a loop instead.  
  _delivery:_ Calm and practical; stress 'a thousand' and 'five thousand', clear and reassuring on the fix.
- **s10a** (narrator): So when do you reach for this? When you're handed the root of a tree, or a hierarchy, like folders. When a node's answer comes from its two children, like Maximum Depth, or Invert Binary Tree. Or when it says level by level.  
  _delivery:_ Confident, listing; a light stress on each problem name, a breath at each comma.
- **s10b** (narrator): Not when values must stay sorted for fast lookups: that's a binary search tree. Not when you always need the smallest next: that's a heap. And not when things loop back, like a grid... that's a graph.  
  _delivery:_ Steady contrast; stress each 'not', a pause before 'that's a graph'.
- **s11a** (narrator): The photo's done, and here's what Tara learned. You hold only the root, and every node is the root of a smaller tree. Depth first dives down one branch, using recursion. And level by level uses a queue, one row at a time.  
  _delivery:_ Warm and satisfied, summing up; a small pause after 'learned', even weight on each of the three lines.
- **s11b** (Tara): My turn! Five nodes in a chain, each with only a left child. How deep does the stack get?  
  _delivery:_ Excited, teasing; stress 'My turn', slow on 'only a left child', rising question.
- **s11c** (narrator): Pause the video, and work it out.  
  _delivery:_ Gentle and inviting; slow, with a pause after 'video'.
- **s11d** (narrator): Five. Each call waits for the one below it, so all five are on the stack at once. For a chain, the stack is as deep as the tree has nodes. Now step through it yourself, on the depth-first track.  
  _delivery:_ Clear reveal on 'Five', then calm explanation; warm and encouraging on the last sentence.

## Review rounds

- Look test and round 1, light and dark: `../stand-in/keyframes/` (look-*, r1-*, r1b/r1c-light, r1-dark).
- Round 2, dark (from draft-dark.mp4): `keyframes/r2-dark/{board,phone,gray}.jpg`.
- Round 2, light (snapshots of the current build): `keyframes/r2-light/{board,phone,gray}.jpg`.
- Round 3 check, s11 self-test with Tara moved clear of the chain: `../stand-in/keyframes/r3-s11b/`.
- Round 3 (coordinator's r2 notes, visual only): pinned labels now render at least 50 px (a film-level `pin` wrapper in world.js) and card captions at 40 px or more; the s08 depth and leaf tags are 60–66 px; s01 is framed so the lanterns sit fully in shot, and the title sits between the lanterns and the crowd; the s03 Arjun shot is pulled back; the s04 subtree uses rings and an outline, with no fill; s05 shows "a new tree · root 7" as the tree swaps; the s11 tree drops below the recap card and steps out for the self-test; the dark sky is lifted to a blue night. Checks: `../stand-in/keyframes/r3c-light`, `r3d-light`, `r3e-light`, `r3f-dark`. Full drafts: `../stand-in/out/r3-light.mp4` and `r3-dark.mp4`, with boards in `keyframes/r3-light` and `keyframes/r3-dark`.
- After r3 approval (visual only, no new draft): the s04 subtree outline is now a solid coral frame of four bars instead of a 1-px line. Check: `../stand-in/keyframes/r4-s04/`. The r3 drafts don't include this change; the final renders will.
- Earlier minor points (some fixed in r3): the s01 title card sits over the crowd; the s04 subtree panel tints the nodes; the s07 "queue: one whole row" pill touches the node row; Tara slides left for about 0.4 s as the s11 chain appears.

## Files

- `storyboard.json`, `scenes/s01–s11.js` + `.cues.json`, `scenes/world.js` (film-only set, mood, btree, notes), `scenes/data.js` (generated).
- `code/examples.py` builds every tree and checks it against the traces, then writes `code/examples.json` and `scenes/data.js`.
- `verified_facts.md`, `sources.md`.

## Finishing (run from the repo root, in this order)

1. `python3 films/_kit3d/import_voice.py films/_lessons/trees/3d`
2. `python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/trees/3d`
3. If a clip is flagged as fast: `python3 films/_kit3d/slow_clip.py films/_lessons/trees/3d <beat> 0.9`, then rerun step 2
4. `node films/_kit3d/build.mjs films/_lessons/trees/3d && (cd films/_lessons/trees/3d/video && npx hyperframes lint)` (needs 0 CUE WARNINGS)
5. In `films/_lessons/trees/3d/video`: `export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)`, then
   `python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 -o ../out/light.mp4` and
   `python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --variables '{"theme":"dark"}' -o ../out/dark.mp4`
6. `qa_video.py` on both `out/light.mp4` and `out/dark.mp4`
7. `node films/_kit3d/publish.mjs films/_lessons/trees/3d trees --track dfs`
8. `npm run validate`
