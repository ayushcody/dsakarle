# Research: dynamic-programming/coin-change (algorithm short)

All numbers come from `data/trace.json` (preset `coins = [1, 3, 4]`, `amount = 6`, result `2`), checked by `node films/_kit/check-storyboard.mjs films/dynamic-programming/coin-change`.
"Biggest coin first gives 4 + 1 + 1 = 3 coins, 3 + 3 = 2 is better" is the site's own claim (`examples[2].approach[3]`, `conceptQuiz[3]`).
Time O(amount · number of coins) and space O(amount) are `examples[2].time` and `.space`.

## Claims the site does not already make
None.

## Dropped
- "Coin change is NP-hard in general / greedy works for some coin systems (for example standard currencies)": plausible and well known, but not checked in this session, so not said. The film only says greedy failed for this input.

## Method note
No web search was needed. Frames 12 to 24 are told in one fast-forward beat, with one short phrase per frame (all 13 frames are shown, none skipped). The predict is on frame 24 (`best-coin`: which coin is last for 6), and the answer is told in the next beat.

## Cost card

`cost` = time O(amount · coins), space O(amount). Source: narration; dp examples[2].time/space.
