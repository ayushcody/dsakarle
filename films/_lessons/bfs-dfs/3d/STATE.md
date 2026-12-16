# STATE: bfs-dfs 3D film, "The Rumour and the Maze"

## Status
- Storyboard, code/examples.py, all 11 scenes and cues written. Narration is FINAL (locked at review round 2).
- Stand-in (placeholder voice, 155 wpm) builds: 7:57, 11 scenes, 31 clips, 0 CUE WARNINGS, lint 0 errors.
- Review: look test (lt, lt2), round 0 (r0), round 1 (r1, r1b, r1c), round 2 (r2), light and dark, board + phone + gray,
  in `../stand-in/keyframes/`.
- Draft renders (with the post-r2 fixes) queued through with_lock into `../stand-in/out/draft-light.mp4` and `draft-dark.mp4` (lock queue was long).
  Don't run placeholder_voice.py or rebuild the stand-in until both have finished.
- WAITING FOR VOICE: the user records the 31 beats below. No voice work done. No finals, not published.

## Storyboard
| Scene | Title | Beats |
|---|---|---|
| s01 | Who hears it first? | s01a, s01b, s01c |
| s02 | What you need first | s02a, s02b |
| s03 | The ripple and the string | s03a, s03b, s03c, s03d |
| s04 | Name it: grid and queue | s04a, s04b |
| s05 | Watch it run: BFS | s05a, s05b, s05c, s05d, s05e, s05f, s05g |
| s06 | Now dive: DFS | s06a, s06b, s06c |
| s07 | Every route, or one ripple | s07a, s07b |
| s08 | One more track: islands | s08a |
| s09 | Three traps | s09a, s09b, s09c |
| s10 | Spot it | s10a |
| s11 | Back in the village | s11a, s11b, s11c |

## Beats waiting for voice (31; 5 character lines)
| Beat | Speaker | Narration | Delivery |
|---|---|---|---|
| s01a | narrator | Morning, in the valley village. One student whispers a rumour: the fair is coming early. Every hour, everyone who knows it tells all of their friends. So who hears it in hour one... in hour two... in hour three? | Warm storyteller, unhurried; a hush on 'whispers a rumour'; a thinking pause at each ellipsis, and let 'hour three' rise as an open question. |
| s01b | Tara | I heard it in hour two! Can we work out everyone's hour, without waiting all day? | Tara, curious and excited; real delight on 'hour two'; quicker, eager question, stress 'everyone's'. |
| s01c | narrator | We can. And the same idea gets Arjun out of the hedge maze, this evening. There are two ways to explore anything connected: one spreads out, and one dives in. They're called BFS, and DFS. | Warm and encouraging; a small smile on 'We can'; stress 'spreads out' and 'dives in' as a pair; land the title slowly, letter by letter: B, F, S... and D, F, S. |
| s02a | narrator | You'll need three tools. Remember the course map, with villages joined by roads? Things joined by links make a graph. Here, the students are the things, and each friendship is a link. | Friendly recap pace; a lift on 'Remember the course map'; stress 'things' and 'links'; easy and clear. |
| s02b | narrator | Then, the ticket counter: a queue, where whoever joined first leaves first. And the canteen plates: a stack, where the newest plate comes off first. Keep both in mind... they're about to matter. | Same easy pace; stress 'first' twice in the queue line and 'newest' for the stack; a thinking pause at the ellipsis, then a hint of promise on 'matter a lot'. |
| s03a | narrator | Afternoon, at the rice fields. Tara lifts the gate, and water rushes in. It reaches every paddy one step from the gate, then every paddy two steps away, then three... one full ring at a time. That's BFS: a ripple. | Calm and vivid, like describing something lovely; slow, even rhythm on 'one step... two steps... three'; a small pause at the ellipsis; land 'a ripple' softly. |
| s03b | Arjun | My turn, next door. I've got a ball of string, and a hedge maze! | Arjun, steady and a bit playful; a grin in the voice; stress 'ball of string'. |
| s03c | narrator | Arjun follows one corridor as far as it goes. At a dead end, he winds the string back to the last fork that still has a path he hasn't tried, and dives again. That's DFS: go deep, then back up. | Warm narration with a sense of adventure; slow down on 'winds the string back'; stress 'last fork'; crisp on 'go deep, then back up'. |
| s03d | narrator | The water and the string both reach the far corner, in a completely different order. Here's the click: both take the next place off a to-do pile, and never visit a place twice. Take the oldest, and you spread in rings. Take the newest, and you dive. | Thoughtful, then a gentle reveal on 'Here's the click'; slow and clear on the rule; stress 'oldest' and 'newest' as a pair, with a breath between the last two sentences. |
| s04a | narrator | Now let's name the pieces, on the Stage's grid. S is the start, E is the end, and the dark squares are walls, never entered. As the search spreads, each cell gets its distance from S, written inside it. | Clear naming tone, unhurried; a small pause before each name: 'S', 'E', 'walls'; stress 'never entered' and 'distance'. |
| s04b | narrator | Cells we've found, but not explored yet, are the frontier. They wait in a queue, and the front comes out next. The cell being expanded now is the popped cell. And the distance table doubles as the visited set: a blank cell is unseen. | Steady teacher pace; stress 'frontier', 'front' and 'popped cell' as new words; a small turn of voice on 'doubles as'. |
| s05a | narrator | Let's run it. Stamp S with distance zero, and put it in the queue. Now pop it, and look up, right, down, and left. The cell to its right is new, so it gets a one, and joins the back of the queue. So does the cell below. | Calm, even demo pace; a little lift on 'Let's run it'; say 'up, right, down, and left' slowly, like pointing; stress 'one' and 'back of the queue'. |
| s05b | narrator | Next out is the oldest: the one on the right. Its neighbour gets a two. Below it is a wall, so skip it, and S is already stamped. Then the cell below S pops, and stamps a two under itself. | Same steady rhythm; stress 'oldest'; brisk and light on the skips; clear on 'a two'. |
| s05c | narrator | The ripple keeps going. The two in the top row stamps a three below it. The two in the bottom row stamps a three beside it. Then the three in the middle pops, and stamps two fours. | Building momentum; even beats, one number per sentence; stress 'three' and 'two fours'. |
| s05d | narrator | Pause here... three cells are waiting in the queue. Which one comes out next? | Drop almost to a hush on 'Pause here'; a thinking pause at the ellipsis; let the question hang. |
| s05e | narrator | The three in the bottom row, because it joined first. A queue is first in, first out, so every three leaves before any four. Then the fours pop, and E gets a five. | Answer with quiet confidence; stress 'joined first'; slower on 'every three leaves before any four'; land 'a five' with a smile. |
| s05f | Tara | Five steps! And it never even tried the long way round? | Tara, excited and amazed; real surprise on 'Five steps'; a curious rise at the end. |
| s05g | narrator | Never. When E comes out of the queue, its distance, five, is the shortest path, and the route lights up. BFS never compared paths. It reached every cell by its fewest steps first. | Warm and certain; a small pause after 'Never'; stress 'shortest path'; slow and clear on 'fewest steps first'. |
| s06a | narrator | Now swap the queue for a stack, and run the DFS track on a small graph. From zero, dive into its first new neighbour, one. Then on to three, then down to two. Each dive pushes a call onto the stack, like string paid out. | Adventurous but calm; stress 'stack'; a step-by-step rhythm on 'one... three... two'; a smile on 'like string paid out'. |
| s06b | Arjun | Two's neighbours are all visited. Dead end! Do I wind the string back? | Arjun, steady and a bit playful; mock-dramatic on 'Dead end'; an easy, knowing question at the end. |
| s06c | narrator | Yes. Pop back to three, and try its next way: dive to four, back up, then dive to five. Then everything unwinds to zero. The visit order is zero, one, three, two, four, five. BFS on the same graph goes zero, one, two, three, four, five: nearest first. | Encouraging; brisk through the dives; read both orders slowly and evenly, one number per beat; stress 'three, two' in the first and 'nearest first' at the end. |
| s07a | narrator | Why not just try every route, and keep the shortest? On the Stage's grid there are only four routes. But on an open field, six cells by six, there are more than a million. | Curious, a little playful; stress 'every route'; relaxed on 'only four'; real weight and a slight pause before 'more than a million'. |
| s07b | narrator | BFS doesn't care. It visits each of the thirty-six cells once, checking just its four neighbours. That's order R times C on a grid, or order V plus E on any graph. Double the field, and the work about doubles. DFS costs the same. | Calm and certain; stress 'once'; say 'order R times C' and 'order V plus E' slowly and clearly; light and easy on the last two sentences. |
| s08a | narrator | The Stage has one more track: number of islands. Scan the map row by row. Step on land with no label yet? Count a new island, and flood all of it with a search, so it's never counted twice. This map has four. | Brisk tour-guide energy; a curious rise on 'no label yet?'; stress 'never counted twice'; land 'four' with a small pause before it. |
| s09a | narrator | Now, three traps to watch for. The first: stamp a cell when you queue it, not when you pop it. Stamp late, and neighbours keep queueing the same cell. On an open six by six field, that's sixty-one joins to the queue, instead of thirty-six. | Friendly warning tone; stress 'queue it' versus 'pop it'; a beat before 'sixty-one'; firm and simple on 'instead of thirty-six'. |
| s09b | narrator | There's a second trap: BFS counts steps, not kilometres. From the village to the fort, it picks the one long road, ten kilometres. But three short roads make only six. When roads have lengths, use Dijkstra, which swaps the queue for a heap. | Clear and patient; stress 'steps' versus 'kilometres'; a small pause before 'But three short roads'; say 'Dijkstra' carefully: DIKE-stra. |
| s09c | narrator | And a third, for DFS. Recursion can run out of stack on a long, thin corridor. Python stops near a thousand calls deep, so five thousand cells in a row raise an error. Keep your own stack, and it reaches all five thousand. | Knowing and calm; stress 'run out of stack'; a slight pause before 'raise an error'; warm and reassuring on the fix. |
| s10a | narrator | So, when do you reach for it? Fewest steps, when every step costs the same. Everything reachable from a start, like Flood Fill, or Number of Islands. Something spreading minute by minute, like Rotting Oranges. But roads with lengths need Dijkstra, overlapping pieces need dynamic programming, and every subset is backtracking. | Brisk and practical; say the problem names clearly, like titles; a small turn of voice on 'But'; even rhythm through the three 'not this' cases. |
| s11a | narrator | Evening falls on the village. Keep three things. Both searches take the next place off a to-do pile, and never visit a place twice. A queue spreads in rings, and finds the fewest steps. A stack dives deep, then backs up. | Gentle, winding down; a breath between the three lessons; stress 'never twice', 'fewest steps' and 'dives deep'. |
| s11b | Tara | My turn! A popped cell has distance three. What does its new neighbour get? | Tara, excited and quick; real lift on 'My turn'; a curious rise on the question. |
| s11c | narrator | Four. A neighbour is always one step further: three plus one. Now open the Stage, and step through BFS on a grid yourself. | Bright reveal on 'Four'; calm on 'three plus one'; a warm, encouraging close on 'yourself'. |

## Finishing (in this order, after the clips arrive)
```bash
cd /Users/ayushchougula/Desktop/Ayush/Projects/dsakarle
python3 films/_kit3d/import_voice.py films/_lessons/bfs-dfs/3d
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/bfs-dfs/3d   # read every diff; digits in transcripts are fine, cues avoid spelled compound numbers
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py ...                      # only for clips flagged above 170 wpm
node films/_kit3d/build.mjs films/_lessons/bfs-dfs/3d                              # 0 CUE WARNINGS; cd video && npx hyperframes lint -> 0 errors
cd films/_lessons/bfs-dfs/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{{"theme":"dark"}}' -o ../out/dark.mp4
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/bfs-dfs/3d out/light.mp4   # RESULT PASS
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/bfs-dfs/3d out/dark.mp4    # RESULT PASS
node films/_kit3d/publish.mjs films/_lessons/bfs-dfs/3d bfs-dfs --track bfs-grid
npm run validate
```

## Coordinator fixes after r2 (visual only; checked in keyframes/r2fix*, r2fix2*)
- s10 'not this' items show dimmed from the start and light up as each lands; two-line cards fit the board.
- s06 close-up is milder; the graph keeps the left two thirds and the call-stack card sits in the right third.
- s07 counters moved to the top corners, off both plots and the complexity card.
- s01 maze glimpse framed centred and whole. s03 field labels hidden during the maze close-up; wide-shot labels and tags larger.
- Grid index digits 50 px (min 46 on screen), darker.

## Known flaws
- s10: the 'not this' rows are readable (dimmed) before the narration reaches them.
- In gray, s11's "?" cell and the answer cell 4 differ mainly by ring colour; the number change carries it.
