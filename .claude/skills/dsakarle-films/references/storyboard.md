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
          "on_screen": "right steps to 3; 1 flashes in; left steps; 2 strikes out; window sum 9 -> 7.",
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
| `beats[].predict` | `{frame, tag}`: the film pauses on this frame (and holds 4–6 s in the file). A predict on frame i asks about the step i → i+1, so it must be a frame with a `predict` in `trace.json`, it is the **last frame of its beat**, and the answer is told in the next beat. `tag` must be in the trace's `predicts`. |
| `main_track` | lesson films: the track key of `trace` that the main run uses (default: the first key) |
| `beats[].track` | lesson films: which `trace` key this beat's `frames` refer to (default: `main_track`) |
| `beats[].still` | a picture that is not a tracer frame, e.g. `"lesson:shape.scene"` for the lesson's Picture beat |
| `beats[].numbers_ok` | numbers spoken or shown that are not in the beat's frames, each mapped to a checkable source path (`"9": "lesson:template.time"`, `"7": "variable:preset.value.target"`). Keep it small. |
| `cost` (top level) | `{ "time": "O(n)", "space": "O(1)" }` for a short whose algorithm isn't the lesson template's; drawn at a `cost` cue |
| `long_reason` (top level) | a short may run 120–150 s only with a stated reason |
| `rule_spoken` (top level) | `{ "<anchor>": "how the narration says it" }` when the anchor's text has code in it |
| `scenes[].page` / `beats[].page` | page-layout content: `{ eyebrow?, title?, hero?, lines: [ "text" \| { text, cue?, hand?, heading?, divider? } ] }`. Lines write on at their cue; `hand` = Caveat, `heading` = small-caps group label with a rule above (e.g. "Not this"), `divider` = rule above a normal line |
| `beats[].notes` | `[{ target, text, cue?, side? }]` margin notes on a stage beat |
| `cues.r_<anchor>` | the phrase where the narration names a rule; the checker compares it with `anchors` |
| `beats[].speaker` | `narrator`, or `character` (lesson films only, ≤ 2 beats) |

## Rules
- Frames advance only forward and never skip the answer frame. Across all beats, the frame ranges must cover the frames the film shows, in order.
- Every frame that is shown gets a cue (`fN`); `build-film.mjs` fails on a missing cue. Those cue times become `sync` in the manifest, which is what lets the site map film time to Stage frame.
- 40–150 words per beat, written for the ear. A short has 4–7 beats; a lesson film has 10–18. The predict pause and "Your turn"
  are folded into the end of a beat (they are moments, not beats), so they don't break the 40-word minimum.
- The answer frame is the last frame of the run; if an earlier frame is marked `found` (e.g. the first window), the last `found` frame must also be shown.
- Check every storyboard with `node films/_kit/check-storyboard.mjs <film_dir>` (frames, cues, predicts, rule names, every number against the trace, estimated length at 155 wpm). It must print PASS.
- The first visual appears within 1 s of the film start.

## Gate 1 table (one per batch)
| Film | The idea (one line) | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| sliding-window/max-sum-k | Update the two edges, not the whole sum | The problem [0] · Fill the first window [1–4] · Slide [5–13] · The best one [14] | 1:56 | frame 4, `expand-or-shrink` |

Then one table per film: Beat id · Chapter · Frames · Est. s · Opening narration line.
