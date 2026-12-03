# Narration scan: code and symbols a TTS voice will misread

Generated 2026-12-03 by scanning `beats[].narration` in every storyboard under films/ (98 storyboards).
Only `narration` is scanned (that is what the voice reads); `on_screen` and `cues` are not.

Flagged: dotted identifiers (curr.next), index brackets (nums[i]), other brackets, parentheses (incl. O(n)), camelCase, snake_case,
operators (= == < > + * / % += -> &&), math symbols (× ÷ ≤ ≥ − ∞ →), attached signs (-1), backticks/#/@.
Rewrite each into words ("curr dot next" or "the next node", "nums of i", "big O of n", "i minus one", "negative one", "at most").
Note: when a flagged snippet is also a cue phrase (`fN` or `r_<anchor>`), change the cue to the same new words;
the checker matches `r_` cues against a spoken reading of the anchor (see the header of films/_kit/check-storyboard.mjs).

**Summary:** 5 films, 7 beats, 14 flagged snippets.

By kind: big-O 11 · operator 2 · parentheses 1

## films/_lessons/binary-search

| Beat | Kind | Token | Context |
|---|---|---|---|
| s05a | operator | `+` | … 32-bit int in Java and C++ when both are large. Wr… |
| s05a | operator | `+` | …32-bit int in Java and C++ when both are large. Wri… |

## films/_lessons/hash-maps

| Beat | Kind | Token | Context |
|---|---|---|---|
| s05a | big-O | `O(1)` | …h for traps. A lookup is O(1) only on average. If many… |
| s05a | big-O | `O(n)` | …s a long chain and costs O(n). A good hash function an… |
| s06a | big-O | `O(1)` | …n walks one short chain: O(1) on average. A loop of n … |
| s06a | big-O | `O(n)` | …. A loop of n of them is O(n) in total. The map itself… |
| s06a | big-O | `O(n)` | …al. The map itself costs O(n) space, so you trade memo… |
| s07a | big-O | `O(1)` | … On average each step is O(1). Self-test: why do real … |

## films/hash-maps/put-get

| Beat | Kind | Token | Context |
|---|---|---|---|
| s05a | big-O | `O(1)` | …ne short chain, so it is O(1) on average, though a lon… |
| s05a | big-O | `O(n)` | … a long chain could cost O(n). Your turn. |

## films/hash-maps/two-sum

| Beat | Kind | Token | Context |
|---|---|---|---|
| s04a | big-O | `O(1)` | …okup and one store, both O(1) on average, so n numbers… |
| s04a | big-O | `O(n)` | …erage, so n numbers cost O(n) in total. The map takes … |
| s04a | big-O | `O(n)` | … in total. The map takes O(n) space. That is a trade o… |

## films/sliding-window/min-len-target

| Beat | Kind | Token | Context |
|---|---|---|---|
| s01a | parentheses | `(or 0)` | …turn the shortest length (or 0). |
