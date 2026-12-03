# Storyboard schema (with frame sync)

One file per film: `films/<id>/storyboard.json` (lesson films: `films/_lessons/<slug>/storyboard.json`). It is compatible with `LV/scripts/make_audio.py`
(it reads `voice`, `character`, `scenes[].beats[].{id, speaker, narration}`), plus DSA Karle fields for sync.

```json
{
  "id": "sliding-window/max-sum-k",
  "kind": "short",
  "title": "Fixed size (k)",
  "lesson": "sliding-window",
  "voice": "Charon",
  "trace": "data/trace.json",
  "scenes": [
    {
      "id": "s01", "title": "The problem", "layout": "stage",
      "beats": [
        { "id": "s01a", "speaker": "narrator",
          "narration": "Here are six numbers. Which three in a row add up to the most?",
          "frames": [0, 0],
          "on_screen": "Title card fades to the stage; nums 2 1 5 1 3 2 rise into cells; k equals 3 written in the margin.",
          "cues": { "cells": "six numbers", "k": "three in a row" } }
      ]
    },
    {
      "id": "s03", "title": "Slide", "chapter": "Slide the window", "layout": "stage",
      "beats": [
        { "id": "s03a", "speaker": "narrator",
          "narration": "Now slide. Add the one coming in on the right, drop the one leaving on the left. Two small moves, not a whole new sum.",
          "frames": [5, 7],
          "predict": { "frame": 5, "tag": "expand-or-shrink" },
          "on_screen": "right steps to 4; 1 flashes in; left steps; 2 strikes out; window sum 8 -> 7.",
          "cues": { "f6": "drop the one", "f7": "two small moves" } }
      ]
    }
  ]
}
```

## Fields
| Field | Meaning |
|---|---|
| `kind` | `short` or `lesson` |
| `trace` | path to the exported trace, or `{ "<trackId>": path }` for a lesson film |
| `scenes[].layout` | `stage` (scene + rail + vars), `page` (full-width text and illustration), or `split` (two scenes) |
| `scenes[].chapter` | if set, a chapter starts here; its title is shown in the player's chapter rail (≤ 5 words) |
| `beats[].frames` | `[from, to]`: the tracer frames this beat shows, in order (inclusive). Omit for beats with no trace. |
| `beats[].cues` | name → spoken phrase, exactly as in `build/words/<beat>.json`. A frame cue `fN` puts frame N on its word. |
| `beats[].predict` | the film pauses after this frame on the site (and holds 4–6 s in the file). `tag` must match the lesson's predict tags. |
| `beats[].speaker` | `narrator`, or `character` (lesson films only, ≤ 2 beats) |

## Rules
- Frames advance only forward and never skip the answer frame. Across all beats, the frame ranges must cover the frames the film shows, in order.
- Every frame that is shown gets a cue (`fN`); `build-film.mjs` fails on a missing cue. Those cue times become `sync` in the manifest, which is what lets the site map film time to Stage frame.
- 40–150 words per beat, written for the ear. A short has 4–7 beats; a lesson film has 10–18.
- The first visual appears within 1 s of the film start.

## Gate 1 table (one per batch)
| Film | Big idea (one line) | Chapters | Predict pause | Length | Character |
|---|---|---|---|---|---|
| sliding-window/max-sum-k | Update the edges, not the whole sum | Fill · Slide · Best | frame 5: expand or shrink | ~1:30 | — |
