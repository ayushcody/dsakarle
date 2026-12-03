# Research: greedy/jump-game (short)

Data: `data/`. Every number is checked by `node films/_kit/check-storyboard.mjs greedy/jump-game`. Searches were WebSearch only (WebFetch not used); results are summaries of the pages listed.

## Already made by the site
Reach = farthest index any jump so far can land on; stuck when index is past reach; `examples[0]` (Jump Game) and `glossary.reach` ("only ever grows"); O(n) time, O(1) space.

## Claims the site does not make
| Claim | Status | Sources |
|---|---|---|
| Single left-to-right pass tracking the farthest reachable index; O(n) time, O(1) extra space. | Verified (matches the site). | LeetCode 55 write-ups: https://doocs.github.io/leetcode/en/lc/55/ · https://neetcode.io/solutions/jump-game · https://johnkavanagh.co.uk/articles/solving-the-jump-game-problem-with-greedy-algorithms/ (official LeetCode editorial not checked) |

## Dropped
"Never go back to reconsider an earlier index" is the site's mental-model idea (`mentalModel.click`), not a separate claim.

## Method note
Wording for rules with symbols (`= 0`, `−∞`, `+= 1`) is spoken naturally and is not tagged with an `r_` cue, because the checker strips symbols when comparing a cue with the anchor (see the batch review file).

## Cost card

`cost` = time O(n), space O(1). Source: narration; lesson examples[0].
