# Greedy film ("One Meeting Room"): verified facts

Every number on screen comes from `data/<track>/trace.json`, `content/topics/greedy.json` or `code/examples.py`
(asserts; run `python3 code/examples.py` to regenerate `code/examples.json` and `scenes/data.js`). No claim goes beyond the site's lesson.

| # | Claim (beat) | Where it comes from | Status |
|---|---|---|---|
| 1 | Requests 8–12, 9–10, 10–11, 11–12; booking the one that starts first gives 1 meeting in 4 hours (s01) | lesson hook.paragraphs[0]; examples.py hook (greedy by start, hours) | site + asserted |
| 2 | Sorted by start: 8–12, 9–10, 10–11, 11–12; by end: 9–10, 10–11, 8–12, 11–12 (8–12 "slides back to third") (s02b) | examples.py tools (stable sort by end, like the site tracer) | asserted |
| 3 | Earliest end first books 9–10, 10–11, 11–12: 3 meetings, and no plan fits more (s03) | hook.paragraphs[1]; examples.py hook (brute force best = 3) | site + asserted |
| 4 | The tie in end time (8–12 and 11–12 both end at 12) doesn't change the count (s03c) | examples.py (both tie orders give 3) | asserted |
| 5 | Exchange argument: Arjun's best plan 2–4, 4–6, 6–8 (3 meetings, best possible for 1–3, 2–4, 4–6, 6–8); swap 2–4 for 1–3, which ends at 3 ≤ 4; the swapped plan still fits and holds 3 (s04) | hook.aha, template.notes[2]; examples.py exchange | site + asserted |
| 6 | Greedy choice = best-looking pick now, never undone; page row "intervals" 1–2, 2–3, 1–3, 3–4 with callouts "ends first, so keep it", "starts before 3: overlap", "next one to judge" (s05) | mentalModel.glossary, shape | site |
| 7 | Stage track `intervals`: given 1–2, 2–3, 3–4, 1–3; sorted by end 1–2, 2–3, 1–3, 3–4; last end −∞ → 2 → 3 → 3 → 4; keep, keep (touching), drop, keep; removed 1; kept 3 of 4; predict on frame 7 "Drop it" (s06) | data/intervals/trace.json, re-run in examples.py | asserted |
| 8 | A day of 12 requests (8 to 20): sorted by end, greedy keeps 8–9, 9–10, 11–12, 12–14, 14–17, 17–20 = 6; brute force over all 4,096 plans finds no plan with more than 6 (s07) | examples.py day (made-up requests, every count computed) | asserted |
| 9 | Trying every plan: 2^12 = 4,096 plans for 12 requests; 2^30 = 1,073,741,824 ("over a billion") for 30; greedy: 12 / 30 checks after one sort (s08) | examples.py race | asserted |
| 10 | Cost O(n log n) (the sort dominates); beyond the sort it keeps two numbers, last end and removed (s08b) | template.time, template.space, template.notes[3] | site |
| 11 | Jump game 3, 2, 1, 0, 4: reach stops at 3, index 4 is out of reach → false (s09a) | data/jump/trace.json, re-run in examples.py | asserted |
| 12 | Merge intervals sorts by start; 8–10, 1–3, 2–6, 17–20, 15–18 → 1–6, 8–10, 15–20 (5 → 3) (s09b) | data/merge/trace.json, re-run in examples.py | asserted |
| 13 | Trap 1: shortest first books 3–5, which blocks 1–4 and 4–8 (1 meeting); earliest end keeps 1–4, 4–8 (2) (s10a) | template.notes[0], conceptQuiz[0]; examples.py traps.shortest | site + asserted |
| 14 | Trap 2: coins 1, 3, 4, amount 6: biggest first 4 + 1 + 1 = 3 coins; best 3 + 3 = 2 coins; one counterexample throws the rule out; use dynamic programming (s10b) | mentalModel.definition, template.notes[4], recognise.notWhen; examples.py coins (greedy vs DP) | site + asserted |
| 15 | Trap 3: testing start > last end on the Stage preset keeps only 1–2 and 3–4 and removes 2; the right test start ≥ last end removes 1 (s10c) | glossary "overlap", template.notes[1]; examples.py traps.touch | site + asserted |
| 16 | Reach for it: Non-overlapping Intervals, Jump Game, Jump Game II; not this: a pick that blocks a better one later, counting every way, no reason the pick is safe (s11) | lesson examples, recognise.useWhen / notWhen | site |
| 17 | Self-test: 1–3, 2–5, 3–4, 4–7, 6–8 → sorted by end 1–3 yes, 3–4 yes, 2–5 clashes, 4–7 yes, 6–8 clashes = 3 (best possible, brute force) (s12d) | examples.py selftest | asserted |

## Corrections and choices made against the source material
- The series plan lists "ties" as a trap. With the lesson's own data a tie in end time never changes the answer (asserted),
  so the third trap is the edge case the lesson's glossary and notes stress instead: touching ends, `start >= last_end`, not `>`.
- Sorting the hook by end puts 8–12 third, not last (it ties with 11–12 at 12 and the site's sort is stable), so s02b says
  "slides back to third".
- The earlier flat storyboard (`../storyboard.json`) and `../research.md` named the problem "activity selection" (web-sourced);
  this film no longer says it, so no web claim is narrated.
