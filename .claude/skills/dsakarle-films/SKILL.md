---
name: dsakarle-films
description: Make DSA Karle's narrated explainer films and explorable pictures for every lesson and algorithm, in the site's own design language, and wire them into /visualize and the lesson pages. A film is drawn from the real tracer frames (the same numbers, geometry and colour roles as the live Stage), voiced with Gemini TTS using rotated keys, rendered with HyperFrames in light and dark, and synced to the Stage so a learner can pause the film and step through from that exact moment. Use for "make the film/video for <lesson or algorithm>", "film the next batch", "add videos to visualize", "explorable picture", "interactive image", "hover loops", or the film pipeline and its components.
---

# DSA Karle films

DSA Karle teaches by doing: picture → watch it run → predict → try your own → code. Films join that loop; they never
replace it. **A film is the Stage, narrated.** It is drawn from the same tracer frames, the same layout code and the same
colour roles, so when the learner presses *Step through from here*, the film hands over to the live Stage on the same
picture.

> **Lesson films use the cinematic format (v2, Dec 2026).** They are 3D story films with Tara and Arjun in the hill village,
> as in the Trapping Rain Water film. Read `references/cinematic-lesson-film.md` and the per-film plan in `references/series-plan.md`
> first; where they differ from the flat rules below, they win for lesson films. Algorithm shorts keep the flat Stage format.

`K = .claude/skills/dsakarle-films` (this folder). `LV = ~/.claude/skills/learn-video` (voice, QA and lock scripts).
Films are built in `films/` at the repo root (`films/<topic>/<algo>/`, `films/_lessons/<slug>/`, `films/_kit/`).
Only code, traces, research and storyboards are committed there; `films/.gitignore` keeps audio, builds, keyframes and
every video file out of git, and `films/` is excluded from the Next build, tsconfig, ESLint and Vercel. The site itself gets only
metadata (`content/films/*.json`) and components.

## Non-negotiables
1. **The tracer is the truth.** Every value, pointer, window and step in a film comes from `trace.json`
   (`K/scripts/export-frames.ts`), which runs the real algorithm. Never type a number by hand. Any claim the site does
   not already make (history, real-world uses, complexity edge cases) is checked on the web, and its source is noted in `research.md`.
2. **One design language.** Use only the site's tokens, fonts and role colours (`references/design-language.md`).
   Algorithm shorts are flat, at 2× scale: no gradients, glow, 3D, stock footage or music beds. Lesson films are cinematic 3D
   worlds graded in the same palette and role colours (`references/cinematic-lesson-film.md`), with no stock footage and no
   music under speech.
3. **Same pixels.** Scene geometry comes from the site's own pure layout code, bundled by `K/scripts/bundle-stage.mjs`.
   Do not re-implement a layout.
4. **Films serve the interaction.** Every film ends by handing the learner back to the Stage ("Your turn"). Chapters map to
   tracer frames, and the film pauses for the same predict questions as the Stage.
5. **Approval gates.** Storyboards are approved first, then keyframes, then the render. Never render without a yes.
   Batch the gates (one table per path) so the user approves 5–25 films at a time.
6. **Voice from Gemini, and glitch-free.** Use only `LV/scripts` (`make_audio.py`, `words.py`), with keys from
   `~/.config/gemini/keys.env` through `gemini_keys.py`. Follow the audio rules in `~/.claude/CLAUDE.md` exactly.
   Never print a key. If no key works, stop and say so.
7. **Accessible by default.** Every film has captions (WebVTT), a transcript, keyboard controls, no autoplay with sound,
   and a reduced-motion path. Colour is never the only signal (role cues come from `semantics.ts`).
8. **Clear in the site's player.** Lesson films are watched at 360–760 px wide. Follow the clarity rules (text ≥ 44 px at 1080p,
   values ≥ 72 px, at most 3 text elements, one subject per moment), and pass the phone test and the grayscale test at Gate 2.
9. **One narrator voice.** Gemini **Charon**, Indian English, set by the storyboard's `"voice"` plus `"narrator"` block (the voice the user
   picked from `films/_review/voices/`, recorded in `references/cinematic-lesson-film.md`). It never changes between films.
10. **No warping lines.** Renders have no motion blur, so a fast camera makes lockers, tiles and grid lines strobe and crawl
   the wrong way (the Arrays warp). The picture moves at most **24 px per frame**; a big move is a **cut**, never a whip, rush
   or warp, and so is any pass close to shelves or walls or swing over ~20°/s across a busy background; no streaks or speed
   lines; no coplanar surfaces and no two characters in one spot; gear teeth and spokes turn under a third of their spacing
   per frame; no shader noise seeded by film time (it decays into 1 px stripes).
   The build must print no CAMERA WARNINGS or CAMERA NOTES, and `python3 films/_kit3d/motion_check.py <draft>.mp4` must say
   RESULT PASS before review (`references/production.md`, No warping lines).

## The two film formats (+ loops)
| Format | Count | Length | Where it shows |
|---|---|---|---|
| **Lesson film** (cinematic v2) | one per lesson (23) | 6–8 min | top of `/learn/<slug>`, "Watch the film" |
| **Algorithm short** | one per tracer (75) | 60–120 s | **Film** tab in the Stage on `/visualize/<topic>/<algo>` and in the lesson |
| **Loops** | cut from the films | 3–5 s, silent | gallery card hover, and inside explorable-picture hotspots |

The beat structure of each format is in `references/film-formats.md`.
Run `npx tsx K/scripts/export-frames.ts --list` for the live catalogue: it currently shows 23 lessons and 75 unique tracers.

## Workflow
**0. Pilot first (once).**
- Build the shared film kit (step 3) plus one lesson film and one short: `sliding-window` and `sliding-window/max-sum-k`.
- Build the site components (`references/site-integration.md`).
- Get the user's approval on the pilot before batching. The pilot also fixes the narrator voice and pace for the whole site.

**1. Export.**
- From the repo root: `npx tsx K/scripts/export-frames.ts <topic/algo>`, or `--lesson <slug>` for a lesson.
- This writes `films/<id>/data/trace.json` (lessons: `films/_lessons/<slug>/data/lesson.json` + `data/<track>/trace.json`) (frames, rule runs, predict points, preset) and `lesson.json`.

**2. Research and storyboard** (`references/film-formats.md`, `references/storyboard.md`).
- Read the lesson JSON and the trace.
- Verify any extra claim on the web.
- Write `storyboard.json`. Each beat lists the tracer frames it shows (`frames: [from, to]`), so the sync is exact.
- **Gate 1:** show a compact table per batch (film, idea, chapters, length, predict pauses).

**3. Film kit (build once, reuse for every film)** at `films/_kit/`. See `references/stage-renderer.md`.
- `node K/scripts/bundle-stage.mjs films/_kit/stage-geom.js` bundles the site's layout, sketch and semantics code.
- `node K/scripts/film-theme.mjs films/_kit` copies the tokens and fonts.
- `film-stage.js` draws every scene kind from a frame and tweens between frames by element identity.
- `chrome.js` draws the title card, rule rail, "what it remembers" panel, margin notes, predict card, complexity bar and end card.
- Every film imports the kit. A film's own code is its storyboard plus small per-beat directions.

**4. Voice.**
- Run `python3 LV/scripts/make_audio.py <film_dir>`.
- Then `python3 LV/scripts/words.py <film_dir>`, and read every transcript diff.
- Fix misreads by rewording the beat, then `--force <beat>`. Keep the narrator at 150–165 wpm (`LV/scripts/slow_clip.py`).

**5. Build.**
- Each film is a HyperFrames project in `<film_dir>/video`.
- `node films/_kit/build-film.mjs <film_dir>` (written once, in the pilot) assembles the beats from the storyboard, the trace, the word timings and the kit.
- Cues land on spoken words. `npx hyperframes lint` must report 0 errors.

**6. Keyframes → Gate 2.**
- Take 6–8 stills per short and 12–16 per lesson film, in **both themes**, and look at every one.
- Check that values match the trace, nothing clips, text is ≥ 32 px, and role colours are right.
- Publish a review board per batch and wait for approval.

**7. Render, encode, QA.**
- Render light and dark with the same audio:
  `python3 LV/scripts/with_lock.py film-<id> -- npx hyperframes render --fps 30 --quality delivery -o ../out/<theme>.mp4` (from `<film_dir>/video`, so it lands in the gitignored `<film_dir>/out/`),
  with `--variables '{"theme":"dark"}'` for the dark render (one project, same audio).
- `python3 LV/scripts/qa_video.py <film_dir> <mp4>` must print `RESULT PASS`.
- Encode the delivery ladder, posters, loops and captions (`references/production.md`).
- Write `content/films/<id>.json` with chapter, sync and predict times computed from the cue times.

**8. Publish.**
- Upload the media to the CDN the user chose (`references/production.md` → Hosting). Never commit video files.
- Run `npm run validate` (the films schema is part of it once the pilot adds it), then hand the changes to the user to commit.

## Parallel work
- One agent per lesson group (its lesson film plus its shorts), as many in parallel as the session allows, each in its own `films/<id>/` (agents never commit; the lead does).
- Agents never edit `_kit/`. A kit change is made once, by the lead, and every film is rebuilt after it.
- Renders are serialised through `with_lock.py`.
- Track batch status in `films/STATUS.md`, with one row per film: exported, storyboard ✔, voice ✔, keyframes ✔, rendered, published.

## References (read when the step comes up)
- `references/cinematic-lesson-film.md`: **lesson films (v2)**: story arc, cast, clarity rules, craft, voice and sound, lessons from TRW, gates
- `references/series-plan.md`: the plan for all 23 lesson films (world, opener, idea, run, signature, traps)
- `references/design-language.md`: the film bible (canvas, type, colour roles, motion grammar, frame layout, light/dark)
- `references/film-formats.md`: lesson film and algorithm short beat structures, narration voice, the optional learner character
- `references/storyboard.md`: storyboard schema with frame sync, plus an example
- `references/stage-renderer.md`: the film kit (scene kinds, tweening by identity, chrome)
- `references/explorable-picture.md`: interactive pictures (hotspots, popovers, loops, keyboard, mobile)
- `references/site-integration.md`: Film tab, chapter rail, predict pauses, handoff to the Stage, gallery loops, schema, SEO
- `references/production.md`: voice, render, encoding ladder, captions, posters, hosting, QA, file naming
