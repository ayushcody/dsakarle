# Research: binary-search (lesson film)

Site claims reused as is (no outside check needed): the 1-to-100 game and halving chain (`hook.aha`), the dictionary metaphor, glossary words (lo, hi, mid, invariant), O(log n) time / O(1) space, "1,000 numbers take 10 looks, a million take 20", the overflow note, the off-by-one note and the half-open boundary note (`template.notes`), the recognise lists.

| # | Claim in the narration | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | `git bisect` uses binary search: you mark a good and a bad commit, git checks out one in the middle, you mark it good or bad, and the candidates halve each round. | s01c | Verified | Git manual, git-bisect: https://git-scm.com/docs/git-bisect · Debian man page: https://manpages.debian.org/unstable/git-man/git-bisect.1.en.html |
| 2 | The overflow in `(lo + hi) / 2` "hid in widely used code for years". | s05a | Verified, hedged (no year, no named library). Bloch's post says the bug sat in common binary searches (including the one in Programming Pearls); secondary sources say it lived in the JDK for years. | Joshua Bloch, Google Research blog, "Extra, Extra - Read All About It: Nearly All Binary Searches and Mergesorts are Broken": https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/ |
| 3 | Doubling the data adds about one look | (on-screen growth strip, s06a) | Follows from the site's halving note; no outside source needed. | — |

## Dropped
- A year ("2006") and the exact JDK method name for the overflow story: only secondary sources confirmed the JDK link, so both are left out.
- Any "most asked interview question" style claim: not used.

## Method note
WebFetch was not used; verification relied on WebSearch result summaries only. A reviewer with open network access should open the URLs once.
