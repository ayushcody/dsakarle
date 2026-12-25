# Kit changes for the algorithm shorts

Made once, by the lead, on 2026-12-12, and tested on the pilot short `linked-lists/reverse`.

## 1. `publish.mjs`: short mode
- New flags: `--short <lesson>/<algo>` (and `--track <trackId>`). Usage:
  `node films/_kit3d/publish.mjs films/_shorts/<lesson>__<algo> <lesson> --short <lesson>/<algo> --track <trackId>`
- Writes `content/films/<lesson>__<algo>.json` with `id: "<lesson>/<algo>"`, `kind: "short"`, `lesson`, `track`; media in
  `public/films-media/<lesson>__<algo>/`. Light-only: the dark slots point at the light files, as for the lesson films.
- **Sync and predicts come from cues.** In a scene's `sNN.cues.json`, a cue named `f<N>` marks the moment trace frame N is
  on screen; `p<N>` marks the predict pause on frame N (its `tag` is read from the storyboard's `"trace"` file, and the
  publish fails if that frame has no predict). Every short needs at least one `f<N>` cue.
- **Chapters:** the scenes with a `"chapter"` key (`true` = the scene title, or a string) become the chapters; without any,
  every scene is one (the lesson-film behaviour, unchanged).
- Lesson films publish exactly as before.
- Tested: the pilot's manifest had 15 sync points (frames 0-14), 1 predict (`where-does-curr-next-point` on frame 4) and
  4 chapters, and `npm run validate` passed (0 errors, 0 warnings).

## 2. No machine-specific paths; any film folder
- `finish_film.sh` takes a film **folder** as well as a lesson slug: `films/_kit3d/finish_film.sh films/_shorts/<id>`.
  Its Gemini inbox is then `films/_review/voice-scripts/inbox-gemini/<folder name>`. The repo root comes from the
  script's own location.
- `deliver.sh`: repo root from the script's location; the Drive folder is `$FILMS_DRIVE_DIR` (default: the owner's).
- `placeholder_voice.py`: a short's stand-in copy is `films/_shorts/<id>.stand-in` (a lesson film's is still `<lesson>/stand-in`).

## Per-short helpers (in each short's `code/`, copy them for the next short)
- `make_data.py`: `scenes/data.js` from `data/trace.json`, plus time and space from the lesson template that runs the tracer.
- `make_prompt.py`: the Gemini Task-mode prompt, word for word from the storyboard (it refuses to write if any TEXT differs),
  targets from the stand-in timings.
