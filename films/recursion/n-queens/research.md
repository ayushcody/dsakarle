# Research: recursion/n-queens (algorithm short)

4 queens on a 4×4 board, 66 frames, answer [1, 3, 0, 2] (preset 0). Numbers from `data/trace.json`.
Frames shown: 0, 1–9, 15–18, 19–22, 41–44, 57–65 (skipped stretches are narrated as "Fast forward"). The answer frame (65) and the last frame are shown. Rule cues `r_conflict` and `r_unplace` match anchors.

## Length
Est. 117 s, inside the 120 s short limit; no extension needed.

## Claims
- All statements are about the trace. The beat s03a line "Undo the last choice, then try the next option" paraphrases the site's backtracking definition (lesson mentalModel.definition).

## Dropped (unverified or not needed)
- "There are exactly two solutions for 4 queens" (search returned no source; also not used by the trace, which stops at the first solution). Dropped.
- History (Max Bezzel 1848, Nauck 1850, 92 solutions for 8 queens): found in Wikipedia/Educative search summaries (https://en.wikipedia.org/wiki/Eight_queens_puzzle, https://www.educative.io/courses/mastering-algorithms-for-problem-solving-in-cpp/n-queens) but removed to fit the length; not in the storyboard.
- "Backtracking tries far fewer boards than checking them all": removed for length; not in the storyboard.

## Method note
WebFetch was not tried on blocked hosts; verification used WebSearch result summaries only, so a reviewer with open network access should open the URLs once before Gate 1 is signed off.
