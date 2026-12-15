# fast-and-slow-pointers/cycle (short; Stage track "Detect a cycle", id `cycle`)

Status: storyboard ✔, scenes ✔, stand-in build ✔ (1:46, 105.7 s, no cue/camera warnings, lint 0), review rounds r1-r3 (stills) + board (draft) ✔, draft render ✔, motion_check PASS; boards `…stand-in/keyframes/board/` (board, phone, gray) ✔.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/fast-and-slow-pointers__cycle-prompt.md`; inbox `inbox-gemini/fast-and-slow-pointers__cycle/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Into the fog (ch. The problem) | s01a, Tara s01b | 0 | dawn, low behind the runners on stone 3; stones 3, 2 then fog; hook "Straight on, or a loop?" | 17 s |
| s02 Slow and fast | s02a | 0 | camera rises, fog pulls back off the row: 3 2 0 −4; the tail's arrow into fog "?"; pills Tara · slow, Arjun · fast, head; the Stage's 3 rules (move / check / meet) | 20 s |
| s03 Lap by lap (ch.) | s03a, s03b, s03c (gap 2.5) | 1-6 | lap one full pace (slow to 2 on its words, fast to 0, different); predict on frame 4 (`where-fast-lands`: fast on 0 takes two steps, lands on?), held; answer: fast runs −4 → round the hidden U in the fog → comes out on 2 behind slow | 31 s |
| s04 Caught (ch. They meet) | s04a | 7-9 | ▸▸ step counter; lap three: slow to −4, fast 0 then −4; same node, −4 found-green | 10 s |
| s05 The loop, proved (ch. Proved) — SIGNATURE | s05a, Arjun s05b | 10 | fog lifts while the camera cranes high round the right; the hidden arrow −4 → 2 draws on coral, then green on "Return true"; green ring from −4; "cycle → return true"; O(n) / O(1) | 20 s |
| s06 Your turn | s06a | 10 | end card, Stage · Detect a cycle | 9 s |

Words: 216 (narrator 201, Tara 5, Arjun 10). Character lines: 2.

Truth: every value from `data/trace.json` via `code/make_data.py` (`scenes/data.js`): node values, the loop entry (the tail's link), slow / fast per frame (the trace's pointers and vars), the found mark, the predict (frame 4, `where-fast-lands`, answer n1 = 2), the rule cards (anchors), the label.
Time/space: **lesson template** (`content/topics/fast-and-slow-pointers.json` → `template.tracer` is `fast-and-slow-pointers/cycle`): O(n) / O(1).
Rig: `scenes/fs.js` (the same file in all three Fast & Slow shorts): draws the trace at a fractional frame; a pointer follows the list's own links (one hop, two hops, or the tail's link round the U on the ground); slow can run on its own fractional position (`fposSlow`) so "Slow steps…" and "Fast jumps…" land on their own words, within the same trace step. World: `world.js` and `film.js` copied unchanged from the lesson film.
Known: in the fog the back link is not drawn until the signature (as in the lesson film); the Stage draws it from the start. The values card splits a trace step (slow's value can change a moment before fast's, on its own words).
Known (review): while the camera rises in s02 (~0:17-0:20) Tara's pill is briefly clipped at the left edge; when the two runners pass close mid-hop (s03 answer, s04 lap three) their ground pills overlap for a few frames. Draft: `films/_shorts/fast-and-slow-pointers__cycle.stand-in/out/draft.mp4`.
Note: the drafts were rendered before one HUD timing tweak (after the predict answer, the rule card now returns 0.4 s later so it never crossfades over the answer card); the stand-in is rebuilt with it (no cue/camera warnings, lint 0).
