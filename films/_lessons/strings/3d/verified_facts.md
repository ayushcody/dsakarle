# Strings film: verified facts

Every number on screen comes from `code/examples.py` → `code/examples.json` → `scenes/data.js`. The script checks itself
against the site's own tracer frames (`../data/palindrome/trace.json`, `../data/anagram/trace.json`).

| Claim in the film | Source | Status |
|---|---|---|
| "Race car!" has 9 cells (R a c e ␣ c a r !); left starts at 0, right at 8 | `trace.json` frame 0; asserted in `examples.py` | ✅ |
| Run: right skips "!" (8→7); R/r match; a/a (1,6) match; c/c (2,5) match; right skips the space (4→3); they meet on e (3); result true | `trace.json` frames 0–9; the same steps re-run in `examples.py` | ✅ |
| Predict pause: "Left is on 'e' and right is on the space. What happens next?" Answer: skip | `trace.json` frame 7 `predict` | ✅ |
| Palindrome rule: lower-case, ignore everything that isn't a letter or digit | Site topic `hook`/`template`; LeetCode 125 (via doocs mirror https://leetcode.doocs.org/en/lc/125/) | ✅ |
| Self-test "Race a car" → false; mismatch e (index 3) vs a (index 5) after the space at 6 is skipped | Tracer's 2nd preset (`lib/tracers/strings/palindrome.ts`); LeetCode 125 example 2 ("raceacar" is not a palindrome); asserted in `examples.py` | ✅ |
| Copy way: filter → "Racecar", lower → "racecar", reverse → "racecar": 3 new strings, 21 tiles | `examples.py` (7 + 7 + 7) | ✅ |
| Both ways O(n) time; copy way O(n) extra space, pointers O(1) | Site topic `template.time/space/notes[0..1]` | ✅ |
| Python and Java strings are immutable | Python docs ("Strings are immutable sequences of Unicode code points", https://docs.python.org/3/library/stdtypes.html); Java SE 8 String ("Strings are constant; their values cannot be changed after they are created", https://docs.oracle.com/javase/8/docs/api/java/lang/String.html) | ✅ |
| Repeated concatenation builds a new object each time, quadratic overall; use a list and `str.join` (Python) or StringBuilder (Java) | Python docs, same page ("Concatenating immutable sequences always results in a new object… quadratic runtime cost"); site `template.notes[3]`, `conceptQuiz[0]` | ✅ |
| Narration says "In Java, every plus equals lays out a whole new row" (not Python, because CPython may sometimes append in place) | site `template.notes[4]` | ✅ (hedged) |
| `s += ch` seven times → rows of 1..7 = 28 tiles placed, vs 7 | `examples.py` (sum 1..7) | ✅ |
| 'R' is 82 and 'r' is 114 | ASCII; `ord()` in `examples.py` | ✅ |
| anagram / nagaram: a×3, n, g, r, m ×1; every count spent to 0 → true | `anagram/trace.json` frames 0–23; asserted in `examples.py` | ✅ |
| Spot it: Valid Palindrome, Valid Anagram, Group Anagrams (reach for it); longest stretch → sliding window; prefix lookup → trie | site topic `examples`, `recognise.notWhen` | ✅ |

Dropped: the old flat script's DNA restriction-site and frequency-analysis asides (not needed for a beginner film).
