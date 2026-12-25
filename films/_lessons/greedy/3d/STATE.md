# Greedy cinematic film ("One Meeting Room"): state

**Status:** Narration FINAL (frozen after review round 2; storyboard.json sha1 0d552e74). Visuals reviewed; ready for the user's voice. Stopped before finals.
**Stand-in length:** 7:54 (474.5 s), 12 scenes, 34 beats; build shows 0 CUE WARNINGS, lint 0 errors.
**Waiting for voice:** all 34 beats are recorded by the user (no TTS in this run). Finals are NOT rendered and NOT published.

## Storyboard (self-reviewed)
| # | Scene | Beat type | What happens | Speakers |
|---|---|---|---|---|
| s01 | One hall, four requests | cold open | Morning at the hill fort; the day lane 8 to 12 before the meeting hall; four request stones (8–12, 9–10, 10–11, 11–12) arrive at once, plates on their words; Tara books the one that starts first, 8–12 fills the lane, the three short ones turn red and lift away; 1 meeting in 4 hours; the question under the title. | N, Tara |
| s02 | What you need first | prereqs | One tool, sorting by a key (callback to the Sorting film's veranda cards): the stones sorted by start, then by end (8–12 slides back to third); the front glows; "Sort by a key" drops into Tara's satchel. | N |
| s03 | Whatever frees you soonest | idea | Arjun's question (which one frees the hall soonest?): 9–10, 10–11, 11–12 drop in green, 8–12 clashes; the sunlit open strip moves to each last end; 3 vs 1; the click line. | N, Arjun |
| s04 | Why it can't lose | idea (proof) | Tara doubts; the exchange argument on 1 to 8: Arjun's best plan 2–4, 4–6, 6–8 (indigo); 2–4 swaps out for 1–3 (3 ≤ 4), the rest still fits, still 3. | N, Tara |
| s05 | Name it: greedy | name it | The stones fold into the page's "intervals" row 1–2, 2–3, 1–3, 3–4 with the page's callouts, pointer i and last end; "greedy choice". | N |
| s06 | Watch it run | watch it run | Stage track `intervals` frame by frame (row + a small lane behind): sort by end, last end −∞→2→3→4, keep, keep (touching), PREDICT on frame 7 (1–3: drop it), keep; kept 3 of 4, remove 1. | N, Tara |
| s07 | A whole day at the fort | signature | SIGNATURE: the whole day 8 to 20 as a sunlit lane; 12 stones sorted by end; each yes drops in like a stone with a dust ring, the amber last-end post and the sun move on, the rest of the day stays lit; each no turns red; 6 of 12, no plan fits more. | N |
| s08 | Slow vs smart | slow vs smart | A tower of plans climbs to 4,096 (12 requests) while greedy ticks 12 checks after one sort; then 1,073,741,824 vs 30; O(n log n), keeps 2 numbers. | N |
| s09 | The other tracks | other tracks | Jump game 3 2 1 0 4: the amber reach window stops at 3, Tara hops to 3, index 4 red, false. Merge intervals: sort by start, 1–3 + 2–6 → 1–6, 8–10, 15–18 + 17–20 → 15–20. | N |
| s10 | Three traps | traps | Shortest first (3–5 blocks 1–4 and 4–8: 1 vs 2); coins 1, 3, 4 for 6 (4+1+1 = 3 coins vs 3+3 = 2, dynamic programming); start > last end removes 2, start ≥ last end removes 1. | N |
| s11 | Spot it | spot it | Reach for it: Non-overlapping Intervals, Jump Game, Jump Game II; not this: a pick that blocks a better one later, counting every way, no reason the pick is safe. | N |
| s12 | Recap and your turn | recap + self-test + end | Evening, lamps lit; three recap lines and the satchel; Tara's self-test (1–3, 2–5, 3–4, 4–7, 6–8: how many fit?), held pause, decided on their words: 3; end card "Meetings: earliest end first". | N, Tara |

Character lines: 5 (Tara s01b, s04a, s06e, s12b; Arjun s03b), all under 20 words. Signature: s07 (the sunlit day lane, six stones).
Mood: morning (s01-s05) -> noon (s06-s08) -> golden afternoon (s09-s11) -> evening with lamps (s12). Dark theme: a moonlit night fort,
torches and lit hall arches, mid-dark paving, hemisphere + moon fill so no frame reads black.
World: a Sahyadri-style hill fort of grey basalt (walls, two bastions), a sandstone meeting hall with three arches and a dome,
the day lane (a carved stone plinth with hour labels and a sunlit "open" strip from last end), cream request stones whose length is their time.

## Beats waiting for voice (34)
Every beat has a `delivery` note in storyboard.json. Record each as `films/_review/voice-scripts/inbox/greedy/<beat>.wav`.
- `s01a` (narrator): Morning at the hill fort. Tara is keeping the fort's one meeting hall today, and four requests have come in: eight to twelve, nine to ten, ten to eleven, and eleven to twelve. Only one meeting can use the hall at a time.
- `s01b` (Tara): Eight o'clock starts first, so I'll say yes to that one!
- `s01c` (narrator): So the hall is booked from eight to twelve... and the whole morning is gone. The three short meetings are turned away. One meeting, in four hours. Which request should she say yes to first, to fit in the most?
- `s02a` (narrator): Before we answer, one tool. Remember sorting the cards on the school veranda? Sorting puts things in order by one field, the sort key. Change the key, and the same four requests come out in a different order.
- `s02b` (narrator): Sorted by start, eight to twelve comes first. Sorted by end, nine to ten comes first, and eight to twelve slides back to third. Choose the right key, and the best pick is always waiting at the front.
- `s03a` (narrator): Arjun asks a better question. Not, which one starts first, but which one frees the hall soonest? Nine to ten ends at ten, before any other. So Tara says yes... and she never reopens that choice.
- `s03b` (Arjun): Now ask the same question again, for whatever still fits!
- `s03c` (narrator): Ten to eleven ends next. Yes. Eight to twelve clashes, so no. Eleven to twelve. Yes. Three meetings, where grabbing the first one gave only one. Each yes leaves as much of the day open as it can.
- `s04a` (Tara): But how do we know a different first pick isn't even better?
- `s04b` (narrator): The answer is a proof, called an exchange argument. Take any best plan, like Arjun's: two to four, four to six, six to eight. Now swap his first meeting for the one that ends earliest... one to three.
- `s04c` (narrator): One to three ends at three, no later than four. So everything after it still fits, and the plan still holds three meetings. Swapping in the greedy pick never makes a best plan worse, so taking it is always safe.
- `s05a` (narrator): This is a greedy algorithm. At every step it takes the choice that looks best right now, the greedy choice, and never undoes it. On the lesson page, the meetings become a row of intervals, sorted by end.
- `s05b` (narrator): One to two ends first, so keep it. Then one number does the remembering: last end, where the last kept interval finishes. One to three starts before three, so it overlaps. And the pointer, i, marks the next one to judge.
- `s06a` (narrator): Let's run the Stage's track. Four intervals: one to two, two to three, three to four, and one to three. Sorted by end, one to three moves up, ahead of three to four. Nothing is kept yet, so last end starts at minus infinity.
- `s06b` (narrator): One to two fits, so keep it, and last end is two. Two to three starts at two, exactly when the last one ends. Touching is fine, so keep it. Last end becomes three.
- `s06c` (narrator): Next, one to three. Last end is three, and it starts at one. Keep it, or drop it? Pause, and decide.
- `s06d` (narrator): Drop it. It starts at one, before three, so it overlaps. Removed becomes one. Last, three to four starts at three. Touching again, so keep it. Three kept out of four, so the fewest to remove is one.
- `s06e` (Tara): One sort, one pass, and not a single choice undone!
- `s07a` (narrator): Now, a whole day at the fort. Twelve requests, from eight in the morning to eight at night. The sun is up, and the whole day is open.
- `s07b` (narrator): Sorted by end, Tara takes them in turn. Eight to nine, yes... it drops into the day like a stone. Nine to ten, yes. Eight to eleven clashes, so no. And after each yes, the rest of the day stays as open as it can be.
- `s07c` (narrator): Yes, and no, all the way to evening. Six meetings, out of twelve requests... and no plan at all can fit more than six.
- `s08a` (narrator): How else could you find the best plan? Try every possible plan. With twelve requests, that's four thousand and ninety-six plans to check. Greedy sorts once, then looks at each request once. Twelve checks.
- `s08b` (narrator): With thirty requests, that's over a billion plans, against thirty checks. The sort costs the most, so greedy is O of n log n... and beyond the sort, it keeps just two numbers.
- `s09a` (narrator): The Stage has two more tracks. Jump game keeps one number too: reach, the farthest index you can land on. With three, two, one, zero, four, reach gets stuck at three, so the last index is out of reach.
- `s09b` (narrator): And merge intervals sorts by start instead, then sweeps once, stretching a block while the next one overlaps. Five intervals become three: one to six, eight to ten, and fifteen to twenty.
- `s10a` (narrator): Now, watch for three traps. The first is the wrong sort key. Shortest first sounds clever, but three to five sits between one to four and four to eight, and blocks them both. Earliest end keeps two.
- `s10b` (narrator): The second is trusting greedy without a proof. Make six from coins of one, three and four. Biggest first takes four, one, one... three coins. But three plus three needs only two. One counterexample is enough. Problems like this need dynamic programming.
- `s10c` (narrator): The third is the edge. Test 'starts after last end', instead of 'at or after', and touching meetings get dropped. On the Stage's four intervals, you'd remove two, when the answer is one.
- `s11a` (narrator): When do you reach for greedy? When you're picking the most, or the fewest, from intervals or tasks, and one sort makes the best pick obvious. Non-overlapping Intervals. Jump Game. Jump Game Two.
- `s11b` (narrator): But not when a choice now can block a better one later, like those coins. Not when you must count every way. And not when you can't say why the pick is safe.
- `s12a` (narrator): Evening at the fort. Here's what Tara learned. Sort by the right key, so the best pick comes first. Take what frees you soonest, and never look back. And keep a proof... a rule that only sounds right can fail.
- `s12b` (Tara): My turn to test you! How many of these five meetings fit?
- `s12c` (narrator): Pause the video, and work it out.
- `s12d` (narrator): Three. Sorted by end: one to three, yes. Three to four, yes. Two to five clashes. Four to seven, yes. Six to eight clashes. Now step through it yourself, on the Meetings track.

## Review
- Look test + all-scenes snapshot sheets, light and dark: `../stand-in/keyframes/snap-all1-{light,dark}/`.
- Round 1 fixes (snapshot stills, light + dark): `../stand-in/keyframes/wip-r1-*`, `wip-r2-*`, `wip-r3-*` — Arjun/Tara crops, s04 and s09 framing, the cut "intervals" pill, s08 block layout and card overlap, s10 coin set, s11 card overlap, satchel placement.
- Round 2: full dark draft `../stand-in/out/draft-dark.mp4` boarded at 27 times → `../stand-in/keyframes/r1-dark/{board,phone,gray}.jpg`: lit night fort, mid-dark paving, no black or empty frame, text legible on phone. Its fixes (s04 opening wide shot, s09 merge pulled back, s04 characters inward) checked in `wip-r4-{light,dark}`.
- The light draft render was cancelled by the coordinator to clear the queue; light was reviewed from snapshot stills (wip-r1..r4-light) instead.
- Coordinator review of the light draft (`../stand-in/keyframes/light-final/`), fixed and checked with light snapshot stills (`wip-fix5..fix8-light`):
  s07 stones are on screen within 0.3 s, the stack is lower and the camera wider so nothing is cut at the left, and the "sorted by end" card moved to the bottom, clear of the falling stones;
  the s10 trap-1 card shows at 0.2 s (bottom, clear of the 4–8 stone); the s12 recap card shows at 0.3 s with all three lines dimmed, each brightening on its words.
- The film is light theme only from now on (coordinator); the dark draft above is kept for reference only.
- Known small flaws left: in s06 Tara stands at the left edge until her line; in s11 the cards sit close to the characters' heads.

## Files
- `storyboard.json`; `code/examples.py` -> `code/examples.json` -> `scenes/data.js` (asserts every number, re-checks the three traces, brute-forces every "best")
- `scenes/world.js` (film-only: the fort, the day lane, request stones, dust rings, coins, HUD helpers)
- `scenes/s01.js`-`s12.js` + `*.cues.json`; `verified_facts.md`, `sources.md`
- Stand-in copy: `../stand-in/` (rebuilt by placeholder_voice.py; never publish from it). Draft renders: `../stand-in/out/draft-{light,dark}.mp4`. Boards: `../stand-in/keyframes/`.

## Finishing commands (in order, from the repo root)
```bash
python3 films/_kit3d/import_voice.py films/_lessons/greedy/3d          # clean, transcribe, diff the recorded clips
python3 ~/.claude/skills/learn-video/scripts/words.py films/_lessons/greedy/3d   # word timings; read every diff
python3 ~/.claude/skills/learn-video/scripts/slow_clip.py films/_lessons/greedy/3d <beat> 0.9   # only beats flagged FAST (>170 wpm)
node films/_kit3d/build.mjs films/_lessons/greedy/3d && (cd films/_lessons/greedy/3d/video && npx hyperframes lint)   # 0 CUE WARNINGS, 0 errors
cd films/_lessons/greedy/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
cd ../../../../..
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/greedy/3d films/_lessons/greedy/3d/out/light.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/greedy/3d films/_lessons/greedy/3d/out/dark.mp4
node films/_kit3d/publish.mjs films/_lessons/greedy/3d greedy --track intervals
npm run validate
```
If a cue warns after the real words arrive, add the heard form to that cue's list in `scenes/<sid>.cues.json`
(numbers: the transcriber writes digits, e.g. "4096"; most cues already list a digit form as an alternative).
