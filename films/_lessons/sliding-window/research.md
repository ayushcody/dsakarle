# Research: sliding-window (lesson film)

Data: `data/lesson.json` (hook, aha, mental model, shape, recognise, template) and `data/{fixed,variable,no-repeats}/trace.json`.
Main track is `fixed` (`sliding-window/max-sum-k`, preset `nums = [2, 1, 5, 1, 3, 2]`, `k = 3`, result `9`).
Every number is checked by `node films/_kit/check-storyboard.mjs films/_lessons/sliding-window`. Numbers that do not come from trace frames
are declared per beat in `numbers_ok` with a `from` path into lesson.json or a trace, and the checker resolves and verifies each one.

## Already made by the site (no outside source needed)
| Narration | Source in the site |
|---|---|
| Hook: 24 hourly numbers, 22 stretches of 3, 66 additions; hours 3–5 and 4–6 share two hours | `hook.question`, `hook.paragraphs` |
| "Same two steps whether the stretch is 3 hours long or 3,000" | `hook.aha` |
| Train window metaphor; "never recompute the window" | `mentalModel.metaphor`, `mentalModel.click` |
| The picture: window over 1, 5, 1; add on the right, drop on the left | `shape.scene`, `shape.callouts` |
| Variable window: shortest stretch with sum at least 7; window with a set: longest stretch with no repeats | `variable` and `no-repeats` trace `preset` / `title` |
| Use when: contiguous, subarray, substring; given size; longest/shortest stretch with a rule. Not this: two numbers anywhere in a sorted array → two pointers | `recognise.useWhen`, `recognise.quiz[1]` |
| Trap 1: negative numbers break "sum at least target" (shrinking can raise the sum) | `recognise.notWhen[2]`, `conceptQuiz[4]` (content/topics/sliding-window.json) |
| Trap 2: a variable window needs `while`, not `if`; keep shrinking until the rule holds | `template.notes[1]` |
| At most 2n small steps, O(n) time; running sum O(1); a set grows with the window or alphabet | `template.notes[0]`, `template.notes[2]`, `template.time/space`, `examples[2].space` |
| "Double the array, and the work about doubles" | follows directly from O(n) (`template.time`); hedged with "about" |
| Self-test: a while loop inside the for loop, why still O(n)? | `conceptQuiz[2]` (content/topics/sliding-window.json) |

## Claims the site does not make (verified on the web)
| # | Claim in the narration | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "About n times k additions becomes about n" (brute force O(n·k) vs sliding window O(n)) | s01b | Verified; hedged with "about". | GeeksforGeeks, "Sliding Window Technique": https://www.geeksforgeeks.org/?p=141863 · Naukri Code360, "Sliding Window": https://www.naukri.com/code360/library/sliding-window · freeCodeCamp: https://www.freecodecamp.org/news/sliding-window-technique/ |
| 2 | "A moving average, like a stock's average price over recent weeks, is often updated the same way: add the newest value, drop the oldest." | s01c | Verified. Wikipedia's "Moving average" describes the simple moving average update as the new value entering the sum and the oldest dropping out; finance sources describe moving averages of stock prices. Hedged with "often" (some implementations recompute, or periodically re-sum to limit floating-point drift). | Wikipedia, "Moving average": https://en.wikipedia.org/wiki/Moving_average · Britannica Money, "Using moving averages to gauge market trends": https://www.britannica.com/money/what-are-moving-averages · Rosetta Code, "Averages/Simple moving average": https://RosettaCode.org/wiki/Moving_Average · wickra-core SMA source (notes rounding drift and periodic re-sum): https://docs.rs/wickra-core/0.6.7/src/wickra_core/indicators/sma.rs.html |
| 3 | "Network protocols such as TCP use a sliding window to limit how much data is in flight." | s01c | Verified. TCP flow control: the receiver advertises a window, and unacknowledged bytes in flight must fit within it (and within the congestion window). The narration says "the same picture", not the same algorithm. | IBM Docs, "TCP flow control and the sliding window": https://www.ibm.com/docs/en/SSGSG7_7.1.1/com.ibm.itsm.perf.doc/c_network_sliding_window.html · Rutgers CS 352 lecture notes, "Flow control": https://people.cs.rutgers.edu/~sn624/352-S22/lectures/14-tp-flow-control.pdf · Loyola, "An Introduction to Computer Networks", Sliding Windows: https://intronetworks.cs.luc.edu/1/html/slidingwindows.html · WPI, "TCP Sliding Windows" (slides): https://web.cs.wpi.edu/~rek/Undergrad_Nets/C02/TCP_SlidingWindows.pdf |

## Verified but not used
- Sliding-window rate limiting (counting requests in a moving time window), Cloudflare engineering blog, 2017:
  https://blog.cloudflare.com/counting-things-a-lot-of-different-things/ . Left out to keep the "why it matters" beat to two uses.

## Dropped (not verified, so not in the narration)
- LZ77-style "sliding window" compression: not checked in this session, so not said.
- Any history of who named or first used the technique: no source found that was checked, so not said.
- "Prefix sums with a monotonic deque" as the fix for negatives: the site says it (`recognise.notWhen[2]`), but it was cut from the
  narration for length, not for truth.

## Method note
WebFetch could not reach en.wikipedia.org or usaco.guide from this session (host not allowed by the network policy), so
verification used WebSearch results and summaries. Open the URLs above once before Gate 1 is signed off.
