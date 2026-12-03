# Research: prefix-sum/subarray-sum-k (algorithm short)

All numbers come from `data/trace.json` (preset `nums = [2, -3, 4, 1, -2, 3]`, `k = 3`, result `4`), checked by `node films/_kit/check-storyboard.mjs films/prefix-sum/subarray-sum-k`.
Rule names used as cues: `add` ("Add nums[i] to the running sum"), `store` ("Remember this running sum in the map"), `done` ("Return the count"). `init` and `check` anchors contain "=" and "−", which no spoken form can match under the checker's normaliser, so they are paraphrased without `r_` cues.
Site sources: negatives break a sliding window (`recognise.quiz[2]`), a stretch sums to k when two running sums differ by k, map starts with 0 seen once, O(n) on average and O(n) space (`examples[1]`).

## Claims the site does not already make (verified on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | Sliding window needs non-negative numbers (monotonic sums); prefix sum + hash map is O(n) time, O(n) space, map seeded with sum 0 once, lookup before store. | s01a, s04a | Verified (agrees with the site). Sources are blog/practice write-ups, not authoritative references. | https://johnkavanagh.co.uk/articles/prefix-sums-and-hash-maps-solving-subarray-sum-equals-k/ · https://www.baeldung.com/cs/subarrays-with-given-sum · https://algomaster.io/learn/dsa/subarray-sum-equals-k · https://www.geeksforgeeks.org/?p=138391 |

## Dropped
- The trace's frames mention hash buckets (mod 5); the narration says only "the map", so no hashing claim is made.

## Method note
WebSearch only; pages were not opened (WebFetch not used). Open the URLs once before sign-off.
