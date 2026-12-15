# sorting/merge-sort

Status: storyboard, scenes, stand-in build (no cue/camera warnings), lint 0, six snapshot review rounds, draft render + motion_check PASS, board reviewed. Waiting for Gemini voice.
Stand-in length: 104.7 s (1:44); 211 words; 11 clips.
Voice: **waiting** for Gemini (prompt: `films/_review/voice-scripts/FOR-GEMINI/sorting__merge-sort-prompt.md`; inbox `inbox-gemini/sorting__merge-sort/`).

| Scene | Beat | Trace frames | What you see | Length (stand-in) |
|---|---|---|---|---|
| s01 Eight papers (ch. The problem) | s01a, Tara s01b | 0 | Close on Tara's desk: eight exam papers 5 2 4 7 1 3 2 6 stand in a row; Tara at the left end, Arjun at the right. On 'a lot to juggle' the eight papers wobble. | 16 s |
| s02 Split, then merge | s02a | 0 | The camera pulls back: the empty merged buffer appears on the floor in front of the desk, indexes 0-7 under the papers. The Stage's three rules appear as named: split, one number is sorted, take the smaller front. | 12 s |
| s03 One split, one merge (ch. Watch it run) | s03a, s03b, s03c | 1-8 | Full pace: the coral window over 0-7, a gap opens after index 3; again after 1; again after 0; 5 stands alone (base). Merge: i on 5 (teal), j on 2 (indigo), k on buffer slot 0; the predict card. Answer: 2 flies down into slot 0, then 5, then both rise back: 2 5. | 28 s |
| s04 Faster (ch. Fast-forward) | s04a | 9-36 | Wider: the same moves fast-forwarded with the step counter; 4 7 merge, 2 5 meets 4 7 -> 2 4 5 7; the right half splits and merges: 1 3, 2 6, then 1 2 3 6. Counter 'merges done' climbs to 6 of 7. | 16 s |
| s05 The last merge (ch. The last merge) | s05a, s05b, Arjun s05c | 37-47 | SIGNATURE: the camera glides low along the buffer; the papers leave the two halves in turn (teal left, indigo right) and lock into the buffer like the teeth of a zip, one per number said; the run rises back into nums; a found-green wave along 1 2 2 3 4 5 6 7; cost card and '3 levels'. | 25 s |
| s06 Your turn | s06a | 47 | End card over the veranda at golden hour: 'Step through it yourself' with the Stage track name 'Merge sort'. | 8 s |

Truth: every value from `data/trace.json` via `code/make_data.py` (scenes/data.js). Cost: time O(n log n), space O(n) from the Sorting lesson template (content/topics/sorting.json, tracer sorting/merge-sort, matches; asserted in make_data.py).
Known: In the s03 close shot the floor 'i' pill touches the corner of a landed buffer card for a moment. s04 fast-forwards frames 9-36 at about 0.4 s per frame (the brief's floor); retime cues on the real voice.
