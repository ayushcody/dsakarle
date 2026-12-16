# Dynamic programming cinematic lesson film ("The Fort Stairs"): state

**Status (Dec 2026): finished up to the voice step.** Narration FINAL (frozen at review round 2: the user records from it),
12 scenes and all cues built, review rounds done in both themes on the stand-in voice (`../stand-in/`, silent clips at
155 wpm, 8:21, 0 CUE WARNINGS, lint 0 errors). No TTS was run and no Gemini key was used. Finals are NOT rendered and
nothing is published. `audio/` does not exist yet: every beat waits for the user's recording.

**Light theme only** (series decision): no dark renders; publish maps the dark slot to light.
**Latest draft:** `../stand-in/out/draft-light.mp4` (rendered by the lead), board `../stand-in/keyframes/light-final/`.
Round 1 drafts and boards: `../stand-in/out/r1/`, `../stand-in/keyframes/r1-light/`, `r1-dark/`.
**Fixes after the lead's review (visual only, checked with light snapshot stills in `../stand-in/keyframes/f-*`, `f2-*`, `f3-*`):**
s05/s06 cameras pulled back and recentred (the whole dp row and its label are in frame); s07 Arjun fades out before the
overhead grid; s08 counter card moved clear of the scene tag; s09 cameras show three whole banners, both characters
removed, long answers wrap, banner text hidden in the wide establishing shot (it would be under 40 px); s10 opening
camera recentred so Tara is in frame. The stand-in is rebuilt with these (0 CUE WARNINGS, lint 0 errors) and needs a new draft.

## Numbers (all from `code/examples.py` → `code/examples.json` → `scenes/data.js`, asserted against the stairs trace)
dp for 10 stairs: 1 1 2 3 5 8 13 21 34 55 89 · 89 routes (55 end on a 1-step, 34 on a 2-step) · 45 stairs: 1,836,311,903 ·
ways(10) tree: 177 calls, ways(8) asked 2×, ways(7) 3×, ways(2) 34× · memo: 19 calls · table: 11 cells ·
40 stairs: plain 331,160,281 calls, memo 79, table 41 cells · 3×4 grid: 10 routes · coins {1,3,4} make 6: greedy 3 coins,
DP 2 (3+3) · knapsack best 7 · LCS(ABCB, BCAB) 3 · edit(horse, ros) 3 · LIS(10 9 2 5 3 7) 3 · self-test 11 stairs: 144 = 89 + 55.

## Voice
- **Waiting for voice: all 33 beats** (each has a `delivery` note in storyboard.json). Speakers: narrator (Charon),
  Tara: s01b, s03c, s10a, s12b; Arjun: s01c, s07a.
- Drop the WAVs (named by beat id, e.g. `s01a.wav`) into `films/_review/voice-scripts/inbox/dynamic-programming/`.
- Cue anchors avoid number words (hyphenated numbers never match), so a reworded number does not break timing.

- **s01a** (narrator) — High above the village stands the old hill fort, and ten stone stairs climb up to its gate. Tara has one rule: every move, she climbs one stair, or two. Ten small steps is one way up. Five big steps is another. And if she mixes them... there are many more.
  _delivery:_ Warm storyteller opening, unhurried; a small lift on 'one stair, or two', and let 'many more' trail off with a smile.
- **s01b** (Tara) — So how many different ways can I climb all ten?
  _delivery:_ Tara, curious and excited, looking up the stairs; stress 'different', rising on the question.
- **s01c** (Arjun) — Count them all, Tara. I'll be waiting at the top!
  _delivery:_ Arjun, steady and playful, a friendly dare called down from the gate; a grin on 'at the top'.
- **s01d** (narrator) — Listing them by hand is hopeless. Every extra stair makes the list about one point six times longer, and for forty-five stairs, there are more than one point eight billion ways. There's a smarter way to count... and it's called dynamic programming.
  _delivery:_ Warm and a little amused at 'hopeless'; slow down on the big numbers; a thinking pause at the ellipsis, then say 'dynamic programming' clearly, like a title.
- **s02a** (narrator) — First, one tool you already have. Remember the Russian dolls? Each doll asked the smaller doll inside the same question, until the tiniest one answered on its own. That's recursion: solving a problem by asking a smaller copy of it, with a base case that makes it stop. Keep it handy. Today, it will turn out to be slow... and we'll fix it.
  _delivery:_ Friendly reminder, a little nostalgic on 'Russian dolls'; a beat after 'makes it stop'; a playful pause at the ellipsis before 'and we'll fix it'.
- **s03a** (narrator) — Here's the trick. Forget the whole climb, and look only at the last move. To stand on stair ten, Tara stepped up from stair nine, with one stair... or from stair eight, with two. Every route ends one of those two ways. So, the ways to reach stair ten are the ways to reach stair nine, plus the ways to reach stair eight.
  _delivery:_ Leaning in, sharing a secret; slow on 'the last move'; a short pause at the ellipsis; land the final sentence clearly, stressing 'plus'.
- **s03b** (narrator) — That's a recursion, just like the dolls. Stair nine asks stair eight and stair seven. Stair eight asks seven and six... and the questions keep splitting, all the way down.
  _delivery:_ Building momentum, a little faster with each split; let 'all the way down' drop lower.
- **s03c** (Tara) — Wait... stair eight got asked twice. And stair seven, three times!
  _delivery:_ Tara, noticing something, curious then excited; a thinking pause at the ellipsis, real surprise on 'three times'.
- **s03d** (narrator) — She's right. For ten stairs, this tree makes one hundred and seventy-seven calls, and stair two alone is asked thirty-four times. Every repeat redoes work that was already done.
  _delivery:_ Calm and serious, a gentle 'she's right'; stress the numbers slowly; firm on 'already done'.
- **s04a** (narrator) — So let's never answer the same question twice. When a stair's answer is found, carve it into that stair. Now watch the tree... every call that asked about the same stair folds into that one stone.
  _delivery:_ Hushed and deliberate, a promise; a pause at the ellipsis as the tree starts to fall; wonder on 'that one stone'.
- **s04b** (narrator) — One hundred and seventy-seven calls become eleven numbers, one for each stair. And stair ten simply reads the two stairs below it: fifty-five, plus thirty-four... eighty-nine ways.
  _delivery:_ Quiet delight; slow on the numbers; a small pause before 'eighty-nine ways', landed warmly.
- **s04c** (narrator) — It works like a spreadsheet. Each cell reads a couple of cells that are already filled, and every cell is worked out exactly once. That's dynamic programming: solve each small version of the problem once, write the answer in a table, and build every bigger answer by reading from it.
  _delivery:_ Clear and deliberate, the key idea; a short pause after 'exactly once'; stress 'once', 'table' and 'reading'.
- **s05a** (narrator) — Let's give the pieces their real names. The stairs flatten into a row of cells, called dp. Cell i holds the number of ways to reach stair i: a subproblem, a smaller version of the same question. The first two cells are the base cases. Both hold one: standing still is one way, and so is a single step.
  _delivery:_ Clear teacher voice, unhurried; stress each new term, 'subproblem' and 'base cases', with a tiny pause before each.
- **s05b** (narrator) — Every other cell uses the same formula, called the transition. dp of i equals dp of i minus one, plus dp of i minus two. On the lesson page, it's the cell in focus, reading the two cells behind it.
  _delivery:_ Steady and precise on the formula, a breath at each comma; warmer on the last sentence.
- **s06a** (narrator) — Now let's run the Stage's own example: ten stairs. First, a table with one cell for every stair, from zero to ten. Then the base cases: dp of zero is one, and dp of one is one. Now stair two reads the two cells it can come from: dp of one, and dp of zero.
  _delivery:_ Brisk and friendly, like starting a demo; a small pause before each 'Now'; point with the voice at each cell.
- **s06b** (narrator) — Pause. Both cells hold one. What goes in dp of two?
  _delivery:_ Slow, playful challenge; a full stop after 'Pause', then let the question hang.
- **s06c** (narrator) — Two... one plus one. It's written once, and never worked out again. Stair three reads two and one, and writes three. Stair four reads three and two, and writes five. Then eight, thirteen, twenty-one.
  _delivery:_ Pleased reveal on 'Two'; then a steady rhythm, each stair a little quicker; light and quick on the last three numbers.
- **s06d** (narrator) — Thirty-four, fifty-five... and at last, stair ten reads fifty-five and thirty-four, and writes eighty-nine. The answer is the last cell we filled: eighty-nine ways, and every cell was filled just once.
  _delivery:_ Keep the momentum, then slow down at 'and at last'; real satisfaction on 'eighty-nine', calm on the final clause.
- **s07a** (Arjun) — Inside the fort, I can only walk right, or down. How many routes reach the well?
  _delivery:_ Arjun, steady and a bit playful, setting a puzzle; a small pause after 'right', stress 'well'.
- **s07b** (narrator) — The same idea works in two dimensions. The courtyard is a grid, three rows by four columns. Every stone in the top row and the left column gets a one: the only way there is straight along the edge. Every other stone is the stone above it, plus the stone to its left. Row by row: two, three, four... then three, and six.
  _delivery:_ Calm and visual, like pointing at the ground; stress 'above' and 'left'; an easy rhythm through the numbers.
- **s07c** (narrator) — The last stone reads four above it, and six to its left. So it holds ten. Ten routes to the well, and every stone was filled once.
  _delivery:_ Slower, a small pause after 'six to its left'; a satisfied 'ten', then relaxed.
- **s08a** (narrator) — How much work did the table save? For ten stairs, plain recursion makes one hundred and seventy-seven calls. With a memo, a notebook that remembers each answer, it makes nineteen. And the table fills just eleven cells, from the bottom up.
  _delivery:_ Curious, weighing it up; stress the big number; lighter and quicker on 'nineteen' and 'eleven cells'.
- **s08b** (narrator) — Now try forty stairs. Plain recursion makes over three hundred and thirty million calls. The memo makes seventy-nine, and the table fills forty-one cells. Plain recursion explodes. The table grows in a straight line: big O of n time, and one cell per stair.
  _delivery:_ Raise the stakes on 'forty stairs'; slow and amazed on 'three hundred and thirty million'; then calm and clear on 'a straight line'.
- **s09a** (narrator) — The Stage has more tables to fill. Coin change finds the fewest coins: six is three plus three, so two coins. Knapsack decides, item by item, take it or leave it. Then two tables that compare words: the longest common subsequence, and edit distance. And the longest increasing subsequence finds the longest climb.
  _delivery:_ Light and brisk, a quick tour; a tiny pause between each banner; warm on 'the longest climb'.
- **s10a** (Tara) — What if standing still counts as zero ways? I didn't even move!
  _delivery:_ Tara, curious and a bit cheeky, a genuine question; stress 'zero', excited on the second line.
- **s10b** (narrator) — Tempting... but watch. With dp of zero set to zero, every cell shifts, and stair ten says fifty-five, not eighty-nine. A wrong base case spoils every cell built on it. Standing still counts as one way: the empty route.
  _delivery:_ Gentle, a smile at 'Tempting'; a pause before 'but watch'; firm on 'fifty-five, not eighty-nine'; kind on the fix.
- **s10c** (narrator) — The second trap is the wrong order. Fill from the top stair down, and stair ten reads two cells that are still empty. It writes zero. That isn't slow... it's wrong. Every cell's inputs must be filled first.
  _delivery:_ Clear warning tone; a thinking pause at the ellipsis; stress 'wrong', then calm on the rule.
- **s10d** (narrator) — And the third trap: plain recursion with no memo. It finds the right answer, but it asks the same questions again and again, and the calls explode. Write each answer down.
  _delivery:_ Steady, a little weary on 'again and again'; firm and simple on 'Write each answer down'.
- **s11a** (narrator) — So when should you reach for a table? When a problem asks how many ways, or for the fewest or the most, and the same smaller questions keep coming back, like Climbing Stairs, Unique Paths and Coin Change. But not this: if one local choice is provably safe, like taking the meeting that ends first, that's greedy. To list every subset, use recursion. And for the fewest steps through a maze, a breadth-first search.
  _delivery:_ Practical and brisk, sorting cards; a beat before 'But not this'; quick and clear through the three 'not' cases.
- **s12a** (narrator) — Tara reaches the top just as the sun goes down, and looks back over the whole valley. Here's what she learned. Find the smaller version of the question. Solve each one once, and write it in a table. Then build every bigger answer, in an order where its inputs are already filled.
  _delivery:_ Warm and reflective, a little proud, golden-hour pace; a pause after 'whole valley'; three clear steps with a breath between them.
- **s12b** (Tara) — And if the fort had eleven stairs?
  _delivery:_ Tara, excited and curious, already counting; rising on 'eleven'.
- **s12c** (narrator) — Pause the video, and work it out.
  _delivery:_ Gentle invitation, slow, a smile in the voice.
- **s12d** (narrator) — One hundred and forty-four. Eighty-nine plus fifty-five, the two cells below it. Now step through it yourself, on the Stage's stairs track.
  _delivery:_ Pleased reveal on the number, then a warm send-off; stress 'yourself'.

## Finishing commands, in order (run from the repo root)
```bash
# 1. clean + check the recorded clips (decode, trim, fades, two-pass loudnorm, edge gate)
python3 films/_kit3d/import_voice.py films/_lessons/dynamic-programming/3d
# 2. word timings + transcript diffs (read every diff; re-record misreads, e.g. "one hundred and forty-four")
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/dynamic-programming/3d
# 3. only if words.py flags a clip above 170 wpm, then re-run words.py
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/dynamic-programming/3d <beat> 0.9
# 4. build the real film (must print no CUE WARNINGS) and lint (0 errors)
node films/_kit3d/build.mjs films/_lessons/dynamic-programming/3d && (cd films/_lessons/dynamic-programming/3d/video && npx hyperframes lint)
# 5. final render (light only), through the shared lock
cd films/_lessons/dynamic-programming/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
cd ../../../../..
# 6. QA (must print RESULT PASS), then the board of the final
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/dynamic-programming/3d out/light.mp4
python3 films/_kit3d/board.py films/_lessons/dynamic-programming/3d/out/light.mp4 films/_lessons/dynamic-programming/3d/keyframes/final-light
# 7. publish to the local site, then validate
node films/_kit3d/publish.mjs films/_lessons/dynamic-programming/3d dynamic-programming --track stairs
npm run validate
```
If a recorded clip is longer or shorter than its stand-in, nothing needs re-editing: cues are matched to words and the build
re-times every scene. If a reworded line misses a cue phrase, add an alternative phrase in that scene's `sNN.cues.json`.

## Storyboard (self-reviewed)
| # | Scene | Beat type | What happens | Speaker |
|---|---|---|---|---|
| s01 | Ten stairs to the fort | cold open + hook | Tara at the foot of 10 stairs; 1 or 2 stairs per move; three sample routes; "how many different ways up?"; ×1.6 per stair, 45 stairs = 1,836,311,903; title | N, Tara, Arjun |
| s02 | What you need first | prereq (recursion) | Nesting dolls ask the same question of a smaller copy; base case "just me: 1"; Recursion tool card into the satchel; "slow?" | N |
| s03 | Look at the last move | idea | Ghosts on stairs 9 and 8; ways(10) = ways(9) + ways(8); the call tree grows in the sky: 177 calls, ways(8) ×2, ways(7) ×3, ways(2) ×34 | N, Tara |
| s04 | Write it on the stair | **signature** | The sky tree collapses into the stairs; each answer lands on its stair once (177 → 11); 55 + 34 = 89 ways; "solve once · write it down · build up" | N |
| s05 | Name it | name it | The stairs fold into a row: dp[i] = ways to reach stair i; subproblem; base cases dp[0] = dp[1] = 1; transition dp[5] = 5 + 3 = 8 | N |
| s06 | Watch it run | run (trace) | Stage trace for n = 10: table, base cases, PREDICT dp[2] (held 2.5 s) → 2, fill to dp[10] = 89; cells-filled gauge | N |
| s07 | Rows and columns | other track (2-D) | Arjun's 3×4 courtyard: right/down moves; stone = above + left; edges 1; fill to 10 routes to the well | Arjun, N |
| s08 | Slow vs smart | complexity | Chalk chart: plain 177 → 331,160,281 calls vs memo 79 vs table 41 cells; plain explodes, table O(n) time | N |
| s09 | More tables to fill | breadth | Five banners: coin change (greedy 3 vs DP 2), knapsack 7, LCS 3, edit distance 3, LIS 3 | N |
| s10 | Three traps | traps | wrong base dp[0] = 0 (shifted, not 89); wrong fill order (empty reads, 0; wrong, not slow); no memo (repeats) | Tara, N |
| s11 | Spot it | recognise | Signal: how many ways · fewest or most · repeats; reach for a table (Climbing Stairs, Unique Paths, Coin Change) vs greedy / recursion / BFS | N |
| s12 | The top of the fort | recap + self-test + end | Dusk over the valley; 3 recap lines; Recursion card returns; 11 stairs? (held pause) → 144 = 89 + 55; Step through it yourself on the stairs track | N, Tara |

## Known issues / notes
- s09's banners carry up to 9 short words each (title, input, answer); they are read one at a time by the camera.
- The 144 plaque sits partly behind the end card in the last 6 s (by design the card is the focus).
