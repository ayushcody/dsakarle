# Narration scan: code and symbols a TTS voice will misread

Generated 2026-12-03 by scanning `beats[].narration` in every storyboard under films/ (98 storyboards).
Only `narration` is scanned (that is what the voice reads); `on_screen` and `cues` are not.

Flagged: dotted identifiers (curr.next), index brackets (nums[i]), other brackets, parentheses (incl. O(n)), camelCase, snake_case,
operators (= == < > + * / % += -> &&), math symbols (× ÷ ≤ ≥ − ∞ →), attached signs (-1), backticks/#/@.
Rewrite each into words ("curr dot next" or "the next node", "nums of i", "big O of n", "i minus one", "negative one", "at most").
Note: when a flagged snippet is also a cue phrase (`fN` or `r_<anchor>`), change the cue to the same new words;
the checker matches `r_` cues against a spoken reading of the anchor (see the header of films/_kit/check-storyboard.mjs).

**Summary:** 0 films, 0 beats, 0 flagged snippets.

By kind: 

