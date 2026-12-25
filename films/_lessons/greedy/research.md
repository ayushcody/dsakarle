# Research: greedy (lesson film)

Data: `data/lesson.json` and `data/{intervals,jump,merge}/trace.json`. Main track `intervals` (preset 1–2, 2–3, 3–4, 1–3; result 1). Checked by `node films/_kit/check-storyboard.mjs films/_lessons/greedy`. WebSearch only (no WebFetch).

## Already made by the site
| Narration | Source |
|---|---|
| Hook: 8–12, 9–10, 10–11, 11–12; earliest-end rule books three | `hook.paragraphs` |
| Exchange argument in one line | `hook.aha`, `template.notes[2]` |
| Packing-your-day model, "never look back" | `mentalModel` |
| Shape scene: 1–2, 2–3, 1–3, 3–4 with callouts | `shape` |
| Use / not-this, coins 1, 3, 4 for 6 | `recognise`, `template.notes[4]` |
| Sort key traps (0–10; 3–5 between 1–4 and 4–8) | `template.notes[0]` |
| Cost: O(n log n), two kept numbers | `template.time/space`, `notes[3]` |

## Claims the site does not make (verified)
| Claim | Beat | Status | Sources |
|---|---|---|---|
| "This problem is a classic, often called activity selection." | s01c | Verified. Course notes use the names activity selection / interval scheduling (earliest finish first) and prove it with the exchange argument. | UNC https://www.cs.unc.edu/~shareef/teaching/comp550/slides/07a-greedy.pdf · HKU https://i.cs.hku.hk/~hkual/Notes/Greedy/ActivitySelectionProblem.html · UMD https://www.cs.umd.edu/class/fall2025/cmsc451-0101/Lects/lect05-greedy-sched.pdf |

## Dropped
- Huffman coding / DEFLATE as a real-world greedy use: DEFLATE's use of Huffman coding is sourced (RFC 1951, https://www.rfc-editor.org/rfc/rfc1951), but no source found calling the construction greedy, so not said.
- Any other real-world uses or history of greedy algorithms: not checked.
- Greedy-stays-ahead proof: not used.
