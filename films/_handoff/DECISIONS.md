# Style decisions for the algorithm shorts

## 2026-12-12 — pilot approved (`linked-lists/reverse`)
The owner approved the pilot's style and asked for the first batch. What the pilot fixed for the series:
- **Format:** 6 scenes, ~230 words, 1:45–1:55 on the stand-in; 3–4 chapters (scenes with `"chapter"`), the rest unchaptered.
- **Truth:** `code/make_data.py` turns `data/trace.json` into `scenes/data.js`; a rig draws the trace at a *fractional* frame
  position (`rig.set(t, fpos)`, `fposAt(t, [[cueTime, frame]…])`), so every move on screen is a real tracer step.
  Time/space come from the lesson template that runs the tracer.
- **Sync:** an `f<N>` cue for every trace frame shown (frame 0 at the film's first line), a `p<N>` cue on the predict.
- **Cast pills** sit on the ground in front of the character (below the nodes), never above the head: the top of the frame
  belongs to the rule card (centre) and a counter (right).
- **HUD:** rule card top centre in the Stage's words (`anchors`, "Name" + code line), one counter top right, step counter
  or result bottom centre. Predict card replaces the rule card, held 2.5 s (`gap_before` on the answer beat).
- **Fast-forward:** a "▸▸ step N of M" counter, 0.6 s per frame.
- **Signature:** a camera glide to a new angle on the result plus a found-green wave; then back into the world (carriages).
- **End card:** "Your turn. / Step through it yourself / Stage · <track label>" over the world at dusk.
- **Voice prompt:** `code/make_prompt.py` (series rules + risky words + targets from the stand-in at 155 wpm, range 0.92–1.15×).
