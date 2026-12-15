# Brief: make the DSA Karle algorithm shorts (cinematic format)

You (Claude) are making the **algorithm shorts** for DSA Karle, a site that teaches data structures and algorithms to complete
beginners in India. 23 cinematic lesson films already exist and are approved. You make the shorts that go with them: one
60–120 s film per algorithm, **in the same world, cast and look as the lesson films, and tighter**.

Work from the repo root. Read this whole brief first, then the files in *Read first*.

## 1. What you are making
- The catalogue: `films/_handoff/shorts-list.md` (generated from `npx tsx .claude/skills/dsakarle-films/scripts/export-frames.ts --list`).
  75 unique shorts. 3 catalogue entries repeat a tracer, and each of those shares one film.
- `sliding-window/max-sum-k` already exists, but in an **old flat 2D style**. Don't copy its look. Remake it last in the new style.
- Each short shows on the site in the **Film tab of the Stage** on `/visualize/<topic>/<algo>` and in the lesson. A learner can
  pause it and press *Step through from here*, and the live Stage opens on the same tracer frame. That sync is the product's
  main differentiator, so it is not optional.

## 2. The quality bar
- Watch at least two lesson films first: **Linked Lists** and **Sliding Window**. The owner shares the Drive folder, and the
  posters are in `films/_handoff/reference/`. Your short must look like a scene cut from those films: the same valley,
  Tara and Arjun, the palette, the camera language, type sizes and the motion feel.
- "Better" means tighter. Every second earns its place, the numbers are big and readable on a phone, something meaningful
  moves within 0.5 s of every clip start, and each short has one memorable *signature* shot.
- Read and obey `.claude/skills/dsakarle-films/references/cinematic-lesson-film.md`, sections *Clarity rules*, *Craft*,
  *Voice and sound* and *Lessons from TRW*, and the "no warping lines" rules in `references/production.md`.
  Where they talk about lesson-film beats, use the short beats below.

## 3. The short format (cinematic short v1)
16:9, 1920×1080, 30 fps, **light theme only** (the owner's decision; never render dark). 6–10 clips, about 150–280 spoken words.

| # | Beat | Length | What happens | Source |
|---|---|---|---|---|
| 1 | **Problem in the world** | 6–10 s | Tara meets the problem in the lesson's own world (the same props as its lesson film). Show it within 1 s. | the track's label and preset |
| 2 | **The picture + the rule** | 10–15 s | The world morphs into the site's picture, with the preset input laid out and the 1–3 rules written as they are named. Use the **exact words the Stage uses**. | `anchors`, `ruleRuns` in trace.json |
| 3 | **Watch it run** | 35–70 s | The guided preset, frame by frame, values on screen. Show the first pass of each rule at full pace, then fast-forward repeats with a visible step counter ("step 9 → 14"). Never skip the frame that holds the answer. 2–4 chapters. | `frames` |
| 4 | **Predict pause** | 4–6 s | Stop on the trace's predict frame: "Pause. What happens next?", held 2.5 s, then the answer. | `predicts` (1, at most 2) |
| 5 | **Result + cost** | 8–12 s | The answer marked in found-green; time and space in plain words, as a simple growth picture. | `result`, lesson `template.time/space` |
| 6 | **Your turn** | 4–6 s | End card: "Step through it yourself", with the Stage track named exactly as on the site. | — |

- Cast: the narrator explains. Tara (and Arjun only if the algorithm has a second actor, such as a second pointer or the other end) gets
  **at most 2 lines per short**, each under 15 words. A character never states a definition.
- Colour roles never move: Tara and the left side teal, Arjun and the right side indigo, the focus or decision coral, the answer found-green,
  a mistake error-red. Never use colour alone; add a label, icon or shape too.
- Text at 1080p: labels ≥ 44 px, key values ≥ 72 px, at most 3 text elements on screen besides the eyebrow, each ≤ 8 words.

## 4. Truth and sync (non-negotiable)
1. Export the real tracer: `npx tsx .claude/skills/dsakarle-films/scripts/export-frames.ts <lesson>/<algo>`. Lesson exports are already in
   `films/_lessons/<lesson>/data/<track>/trace.json`. **Every value, pointer, window and step on screen comes from trace.json.**
   Never type a number by hand. A number you need that the trace doesn't hold comes from your own `code/examples.py`
   → `code/examples.json` → `scenes/data.js`, run for real.
2. Every storyboard beat lists the trace frames it shows: `"frames": [from, to]`. The published manifest turns these into `sync`
   (film time → frame), `predicts` (time, frame and the trace's predict `tag`) and 2–4 `chapters`. `npm run validate` checks them
   against the real tracer (`lib/content-schema.ts`, `filmSchema`).
3. Any claim beyond the site's own text (history, real uses) is checked on the web from primary sources, in `verified_facts.md` and `sources.md`.
   If in doubt, leave it out: a short has no room for trivia.

## 5. Where things go
- Each short lives in `films/_shorts/<lesson>__<algo>/` with the same layout as a lesson film's `3d/` folder:
  `storyboard.json`, `scenes/`, `code/`, `audio/`, `build/`, `video/`, `out/`, `STATE.md`.
- **Reuse the lesson's world.** Copy the lesson's world modules, meaning every file in `films/_lessons/<lesson>/3d/scenes/` that isn't
  an `sNN.js` scene or a cues file (for example `fair.js` and `film.js` for Linked Lists, `world.js` for Tries), into your `scenes/`.
  Don't copy its `data.js`: write your own from your trace. Copy, don't import across folders, because `build.mjs` only bundles your own `scenes/`. Don't edit the lesson film's folder.
- The kit is `films/_kit3d/` (`lib.js`, `cine.js`, `build.mjs`, `board.py`, `motion_check.py`, `import_voice.py`, `level_clips.py`,
  `placeholder_voice.py`, `publish.mjs`). Read every exported function of `lib.js` and `cine.js` before you write a scene.
  Study one lesson film's `storyboard.json`, `scenes/sNN.js` and `*.cues.json` end to end as the exemplar (Linked Lists).

## 6. Before the first short: two kit changes (you are the lead for these)
1. **`publish.mjs` short mode.** It currently writes `kind: "lesson"`. Add `--short <lesson>/<algo> --track <trackId>` so it writes
   `content/films/<lesson>__<algo>.json` with `id: "<lesson>/<algo>"`, `kind: "short"`, `lesson`, `track`, and `sync`, `predicts`
   and `chapters` computed from each beat's `frames` and its start time in `video/index.html`. Media goes to
   `public/films-media/<lesson>__<algo>/`. Use `content/films/sliding-window__max-sum-k.json` as the shape reference. Since the films
   are light-only, the dark slots point at the light files, as the lesson films do.
2. **`finish_film.sh` / paths.** The film folder is `films/_shorts/<id>`, not `films/_lessons/<slug>/3d`. Add a `--dir` (or `FILM_DIR`)
   path, and don't hard-code any absolute path: derive the repo root from the script's own location.
Make each change once, test it on the pilot, and write what you changed in `films/_handoff/KIT_CHANGES.md`.
Edit kit scripts atomically (write a temp file, then `mv`), never in place while something is running.

## 7. Voice: Gemini only
The cast is locked for the whole series (`films/_review/voice-scripts/gemini-task/CAST.md`):

| Speaker | Gemini voice | Language | Style line (word for word, every clip) |
|---|---|---|---|
| Narrator | Charon | en-IN | in CAST.md |
| Tara | Leda | en-IN | in CAST.md |
| Arjun | Puck | en-IN | in CAST.md |

- **No other TTS provider, ever** (no ElevenLabs, HeyGen or Kokoro). If Gemini can't be used, stop and tell the human.
- Never print, log, echo or commit an API key.
- **Two ways to get the audio. Use the one your human chooses:**
  - (A) **Gemini app, Task mode.** No keys needed. You write a prompt pack per short, adapted from
    `films/_review/voice-scripts/gemini-task/TEMPLATE.md` (see `make_prompt.py`, `CAST.md` and the existing
    `films/_review/voice-scripts/FOR-GEMINI/*-prompt.md`). The human pastes it, and saves the MP3s or the ZIP in
    `films/_review/voice-scripts/inbox-gemini/<lesson>__<algo>/`. You import with
    `python3 films/_kit3d/import_voice.py films/_shorts/<id> <inbox dir> --keep --source gemini`.
  - (B) **Gemini API** with the human's own keys in `~/.config/gemini/keys.env`, through
    `~/.claude/skills/learn-video/scripts/gemini_tts.py` and `gemini_keys.py` (`make_audio.py`). Copy the `voice`, `narrator` and
    `characters` blocks from `films/_kit3d/storyboard.template.json` exactly.
  - **One source per film:** never mix (A) and (B) clips in one short.
- **Clip rules, for every clip, whichever route you use** (`gemini_tts.py` and `import_voice.py` already do them, so use those and don't
  write your own wrapper):
  1. Decode properly. `audio/wav` responses are a full WAV, so keep only the `data` chunk (a trailing C2PA chunk played as PCM is
     a noise burst). `audio/L16` is raw PCM.
  2. Clean: remove DC, trim to a 0.12 s lead and 0.20 s tail, then a 10 ms fade-in and 30 ms fade-out.
  3. Two-pass ffmpeg `loudnorm` with `linear=true`, at −16 LUFS / −1.5 dBTP.
  4. Edge gate: the first and last 30 ms below −50 dB, the first and last samples near zero, and no burst after the speech.
  5. Transcribe every clip and diff it against the script. Gemini sometimes reads its directions aloud or misreads numbers.
     Spell risky numbers out in the script.
- While the voice isn't recorded yet, build and review with the **stand-in**: `python3 films/_kit3d/placeholder_voice.py films/_shorts/<id>`
  (silent clips at 155 wpm plus word timings). Never publish from the stand-in.
- Pace 145–160 wpm. Slow anything above 170 wpm with `slow_clip.py`.

## 8. Per-short pipeline
1. Read the lesson page JSON (`content/topics/<lesson>.json`), the track in the lesson, and `trace.json`. Then write `code/examples.py` if needed, and `storyboard.json`
   (the beats above, `frames` on every beat, `signature`, `delivery` notes, at most 2 character lines). Self-review it, and put a one-screen table in `STATE.md`.
2. Stand-in voice, then build: `node films/_kit3d/build.mjs films/_shorts/<id>`. It must print **no CUE WARNINGS, no CAMERA WARNINGS
   and no CAMERA NOTES**, and `cd video && npx hyperframes@0.10.22 lint` must report 0 errors. Every `frame(t)` must be pure
   (no Math.random, Date or rAF).
3. Draft render: `npx hyperframes@0.10.22 render --fps 30 --quality draft -o ../out/draft.mp4`, through
   `python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- …`. Run one render at a time: one render already uses every core.
4. Review: run `python3 films/_kit3d/motion_check.py out/draft.mp4 --stills out/motion` and fix every FIX (LINES, FLICKER, STREAK, STRIPES).
   Then run `python3 films/_kit3d/board.py out/draft.mp4 keyframes/r1 <times…>` and **look at** board.jpg, phone.jpg and gray.jpg. Check that values
   match the trace, nothing clips or overlaps, text is readable on the phone board, and the subject stands out on the gray board. At least 8 stills per short, and 2 review rounds.
5. Real voice (route A or B), then `import_voice.py … --audit` shows no FIX and 0 missing beats. Then `level_clips.py films/_shorts/<id>`,
   and rebuild (no cue warnings).
6. Final: `--quality delivery -o ../out/light.mp4`, then `python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_shorts/<id> out/light.mp4`
   must print **RESULT PASS**, and motion_check must be clean.
7. Publish: `node films/_kit3d/publish.mjs films/_shorts/<id> <lesson> --short <lesson>/<algo> --track <trackId>`. Then from the repo root,
   `npm run validate` must pass for your film, and `npm run dev` must show it in the Film tab of `/visualize/<lesson>/<algo>`.
   Pause it there, press *Step through from here*, and check the Stage opens on the right frame.

## 9. Gates (the owner approves; don't skip)
1. **Pilot:** `linked-lists/reverse`. Send the owner the storyboard table, then the review boards, then the final MP4.
   Don't start the batch until they say yes. Note the style decisions they make in `films/_handoff/DECISIONS.md`.
2. **Batches of about 10**, in the order in `shorts-list.md` (Foundations, then Core patterns, then Trees & graphs, then Optimisation).
   For each batch, send one storyboard table and the boards, and get a yes before the final renders.

## 10. Done means (per short)
- [ ] 60–120 s, light only, in the lesson's world with the series cast.
- [ ] Every on-screen number traced to `trace.json` or `code/examples.json`.
- [ ] Build: no cue or camera warnings. Lint: 0 errors.
- [ ] `qa_video.py`: RESULT PASS. `motion_check.py`: no FIX.
- [ ] Voice: one source, Gemini cast, transcripts match the script, `--audit` clean.
- [ ] `content/films/<lesson>__<algo>.json` written, `npm run validate` passes, and the Stage handoff tested in the browser.
- [ ] `STATE.md` updated: status, length, QA numbers, known issues.

## 11. What to send back to the owner
The repo is https://github.com/ayushcody/dsakarle (public); the film work is on branch `feat/films-render`. The kit and the lesson-film
sources are only in the hand-off zip for now, not on GitHub. The full list of what to create is in `films/_handoff/README.md`,
under *What has to be created*. Send work back as a pull request from a fork into `feat/films-render`, with no video files in it.

For each finished short, send the `films/_shorts/<id>/` folder **without** `audio/`, `build/`, `video/` or `out/` (the sources), plus `out/light.mp4`
and `content/films/<lesson>__<algo>.json`. Also send `films/_handoff/KIT_CHANGES.md` and any changed kit files, and add a status row to
`films/_handoff/shorts-list.md`. The owner commits; you don't push to their repository.

## 12. Don'ts
- Don't change the lesson films, `content/` (apart from your own short manifests), or the site code, except the kit changes in section 6.
- No dark renders, gradients, neon, stock footage, music beds or speed lines.
- No invented facts, no "most asked interview question" claims, no placeholder values on screen.
- Don't run two renders at once, and don't delete anything you didn't create.
