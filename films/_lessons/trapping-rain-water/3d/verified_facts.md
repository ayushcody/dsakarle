# Trapping Rain Water: verified facts

Every number on screen comes from `code/examples.py` → `code/examples.json` (run with `python3 code/examples.py`; it asserts its own results).

| Claim in the film | Source | Status |
|---|---|---|
| The problem: given n bar heights (width 1), compute how much rain water is trapped. Example `[0,1,0,2,1,0,1,3,2,1,2,1]` → 6 | LeetCode 42 problem page (https://leetcode.com/problems/trapping-rain-water/); computed in `examples.py` | ✅ |
| Second example `[4,2,0,3,2,5]` → 9 (used as the self-test) | LeetCode 42 example 2; asserted in `examples.py` | ✅ |
| Water above column i = min(tallest bar on its left, tallest bar on its right) − height[i] (each max includes the bar itself, so it is never negative) | labuladong (https://labuladong.gitbook.io/algo-en/interview/trapping-rain-water); NeetCode (https://neetcode.io/solutions/trapping-rain-water); checked by brute force = prefix = two-pointer in code | ✅ |
| Per-column water for the example: 0 0 1 0 1 2 1 0 0 1 0 0 | `examples.json.water` | ✅ |
| leftMax: 0 1 1 2 2 2 2 3 3 3 3 3; rightMax: 3 3 3 3 3 3 3 3 2 2 2 1 | `examples.json` | ✅ |
| The slow way (scan both sides for every column) does 156 looks for these 12 bars; it grows like n² | `examples.json.bruteSteps` (each column scans i+1 to the left and n−i to the right) | ✅ |
| Two arrays of running maxes: O(n) time, O(n) extra space | standard; NeetCode | ✅ |
| Two pointers: move the side with the lower bar; that side's water is decided by its own running max, because the other side already has a wall at least as tall. O(n) time, O(1) extra space | Medium j-t-tech walkthrough; labuladong; the 11-step log in `examples.json.twoPtr` | ✅ |
| The two-pointer run for the example: 11 moves, total 0 → 1 → 2 → 3 → 5 → 6 | `examples.json.twoPtr` | ✅ |
| Running-max demo: 3 1 4 1 5 9 2 6 → 3 3 4 4 5 9 9 9 | `examples.json.runMax` | ✅ |
| Bucket demo: walls 5 and 3 hold water up to 3 | arithmetic | ✅ |
| The site lists Trapping Rain Water as a hard practice problem under Two Pointers ("the shorter of the tallest bars on its two sides… move the pointer on the lower side") | `content/topics/two-pointers.json` practice | ✅ |

Dropped: no real-world "uses" claims (terrain flooding is the 2D version, LeetCode 407, and isn't needed here).
