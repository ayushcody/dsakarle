# Prompts to paste into the DSA Karle project chat

The skill `dsakarle-films` lives in this repo at `.claude/skills/dsakarle-films/`, so a Claude Code chat opened in this
project loads it automatically. Paste one prompt at a time. Each one stops at an approval gate.

---

## Prompt 1: Pilot (do this once)

```
/dsakarle-films

Pilot the DSA Karle films. Read the skill and all of its references first, then docs/DESIGN_SYSTEM.md,
docs/CONTENT_GUIDE.md, lib/engine/types.ts, components/stage/* and components/lesson/*.

Goal: every lesson and algorithm on the site gets a narrated film in the site's own design language,
plus an explorable (interactive) version of each lesson's Picture, woven into the existing Stage and lesson
pages. The film is the Stage narrated: same tracer frames, same layout code, same role colours, and a
"Step through from here" handoff to the live Stage.

Pilot scope:
1. The film kit in ../dsakarle-films/_kit (stage-geom.js, film-theme.css, film-stage.js for every scene kind,
   chrome.js, build-film.mjs, a gallery.html that renders every scene kind in both themes). Screenshot the
   gallery beside the live Stage at the same frames, and show me they match.
2. Two films: the algorithm short for sliding-window/max-sum-k and the lesson film for sliding-window.
   Export with scripts/export-frames.ts, research any extra claim, and write the storyboards.
   STOP at Gate 1 and show me the storyboard table.
3. After I approve: make 3 short voice samples of the first beat (Charon plus two other Gemini voices) so I can
   pick the site narrator. Then voice, build, and show me keyframes in both themes on a review board.
   STOP at Gate 2. Do not render before I say yes.
4. In parallel with 2–3, on a new branch: the site components from references/site-integration.md
   (FilmPlayer with theme-matched sources, chapter rail, predict pauses, Step through from here,
   the Film tab in Stage, the lesson Hook film card, ExplorablePicture in PictureSection, gallery hover loops,
   content/films schema + validation, lib/films.ts, VideoObject JSON-LD). Use local placeholder MP4s from the
   pilot keyframes until the real renders exist. Show me the pages running locally (light and dark, desktop and
   phone width) with screenshots. Run npm run check and the e2e tests.
5. Ask me which video host to use (R2 is the default recommendation) before uploading anything.

Rules: no render without my yes; Gemini voice only, through gemini_keys.py (never print a key); follow the
audio rules in ~/.claude/CLAUDE.md; every number from trace.json; don't commit or push unless I ask.
Use up to 5 parallel agents where the work is independent.
```

---

## Prompt 2: A batch (repeat per path once the pilot is approved)

```
/dsakarle-films

Film the next batch: <PATH NAME, e.g. "Foundations"> — every lesson film and algorithm short in that path that
is not yet published (check ../dsakarle-films/STATUS.md and `npx tsx .claude/skills/dsakarle-films/scripts/export-frames.ts --list`).

Use the approved kit and narrator unchanged. One agent per film, at most 5 at once.
1. Export, research, storyboard every film. STOP at Gate 1 with one table for the whole batch.
2. After my yes: voice, build, keyframes in both themes, one review board for the batch. STOP at Gate 2.
3. After my yes: render light and dark, QA (RESULT PASS on both), encode the ladder, loops, posters and captions,
   upload to the host we chose, write content/films/*.json, run npm run validate, and update STATUS.md.
Report anything you corrected or could not verify.
```

---

## Prompt 3: One film (a fix, or a single new algorithm)

```
/dsakarle-films

Make (or remake) the film for <topic/algo or lesson slug>. Same kit, same narrator, same gates:
storyboard → my yes → keyframes (both themes) → my yes → render, QA, publish, manifest.
<optional: what to change, e.g. "the predict pause should be on the shrink decision, not the first expand">
```

---

## Prompt 4: Explorable pictures only (if films are paused)

```
/dsakarle-films

Ship ExplorablePicture for every lesson without waiting for films: hotspots from shape.callouts, popovers with
title + 1–2 sentence body (write them from the lesson JSON, verified), "Step through it" links to the matching
Stage frame, and no loop video yet (poster-less popovers are fine). Follow references/explorable-picture.md exactly.
Show me 3 lessons running locally (light, dark, phone) before doing the rest.
```
