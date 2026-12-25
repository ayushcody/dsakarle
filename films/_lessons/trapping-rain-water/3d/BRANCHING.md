# Branching choices in films: plan

**Goal:** at key moments the film stops and asks a question with 3 options.
- A **wrong** pick turns red and plays a short clip showing *why it fails*. Then the learner goes back to the question, with that option greyed out.
- The **right** pick turns green, plays a short *why this works* clip, and the main film continues.

Only the correct story carries on. "Skip, show me" always plays the right path.

Built first for Trapping Rain Water, then reusable for every film.

---

## 1. How the learner experiences it

```
main film ──▶ ⏸ question card ──▶ pick
                                 ├─ wrong ─▶ red  ─▶ "why not" clip (8–15 s) ─▶ back to card (option greyed)
                                 ├─ right ─▶ green ─▶ "why yes" clip (6–10 s) ─▶ main film resumes
                                 └─ "Skip, show me" ─▶ "why yes" clip ─▶ resumes
```

- The card sits over the paused frame in the site's style: a paper card, a coral border, options as buttons, keys 1/2/3 to pick and S to skip.
- A wrong pick is never punished. The learner sees the failure, then tries again.
- **Choices mode** is a toggle next to the existing Predict toggle, on by default. When it's off, the film plays straight through the "why yes" clips (or skips them).
- Captions, keyboard and screen readers work. The card's text is real HTML, not baked into the video.

## 2. Choice points for Trapping Rain Water

| id | After | Question | Options (✓ = correct) | What the "why not" clip shows |
|---|---|---|---|---|
| c1 | s03a (running max) | Tallest so far after 3, 1, 4, 1? | **4 ✓** · 1 · 9 | 1: the shelf would have to drop, but it only goes up. 9: the 9 hasn't been seen yet; the walker's lantern can't see ahead |
| c2 | s04a (tank, pause before "spills") | Walls 5 and 3: where does the water stop? | **3 ✓** · 5 · 8 | 5: the water rises past 3 and pours over the short wall. 8: the walls don't stack; the water sits *between* them |
| c3 | s06a (one column) | Water on column 5? | **2 ✓** · 3 · 0 | 3: a level of 3 spills over the left wall of 2. 0: the column is empty, but walls on both sides hold water above it |
| c4 | s07c (elegant) | Which walker moves next? | **the one on the lower pillar ✓** · the one on the taller pillar · both | Taller: it settles a column with its own lantern, and the water floats with nothing holding it. Both: the slower side loses its guarantee and the count goes wrong |
| c5 | s09a (self-test) | 4 2 0 3 2 5 holds how much? | **9 ✓** · 7 · 12 | 7: misses column 3 or 4 (shows which). 12: used max instead of min, so the water spills |

Each wrong option gets its own clip (10 in total), and each choice point gets one "why yes" clip (5). So the film gets **15 clips** and about **3 more minutes of narration**.

## 3. Content: new fields in `content/films/<id>.json`

```jsonc
"choices": [
  {
    "id": "c2",
    "t": 131.4,                       // pause time in the main film (from the build cues)
    "resumeAt": 131.4,                // where the main film continues after the right answer
    "question": "Walls 5 and 3: where does the water stop?",
    "options": [
      { "label": "3", "correct": true,  "clip": "c2-yes", "explain": "The shorter wall decides the level." },
      { "label": "5",                   "clip": "c2-no-5", "explain": "Above 3 it pours over the short wall." },
      { "label": "8",                   "clip": "c2-no-8", "explain": "Walls don't add. Water sits between them." }
    ]
  }
],
"clips": { "c2-yes": { "src": { "light": "…", "dark": "…" }, "duration": 8.2, "captions": "…vtt" } }
```

- Add a `choiceSchema` to `lib/content-schema.ts`. `checkFilm` must check that:
  - exactly one option is correct
  - every `clip` id exists in `clips`
  - `t` falls before the film's end
  - there are 2–4 options
- `explain` is the text the card shows after a pick (and the screen-reader text). The clip carries the visual.

## 4. Player: `components/film/FilmPlayer.tsx`

- Reuse the `predictCrossed` pattern in `lib/film-sync.ts`: add `choiceCrossed(choices, from, to)`, which pauses when playback crosses `t`.
- New `components/film/ChoiceCard.tsx` (a CSS module in the film's paper style) with these states: `asking → playing-why-not → asking (option disabled) → playing-why-yes → resume`.
- Clips play in a **second `<video>` stacked on the main one**, so the main film keeps its position. The second video crossfades in through a `--paper` dip of 0.35 s, the same dip the films use between scenes.
- Preload each clip a few seconds before its choice point so there's no wait.
- Theme: the clips swap between light and dark exactly as the main film does.
- Record picks in `lib/progress.ts`, for example "got c4 right first try". That's optional and could feed the site's practice later.

## 5. Making the clips (the 3D film pipeline)

- Each clip is a mini film in the same 3D folder: `branches/<clipId>/`, with its own storyboard beat(s) and voice (Charon, made with `make_audio.py` and checked with `words.py`).
- The clips **reuse the scene modules**. A clip is the main scene's `create()` with a `variant` prop, for example `s04` with `{ variant: "level5" }` so the water keeps rising and spills. Each scene adds its "what if" behaviour behind `info.variant`, so the picture matches the main film exactly.
- `build.mjs` gets a `--clip <id>` mode that builds one clip's `video/` from `branches.json`. Each clip is rendered in light and dark, and QA'd with `qa_video.py` like the main film.
- The main film is built **with a short held beat at each `t`** (about 1.2 s of still frame plus the paused question), so pausing doesn't cut a sentence. In the storyboard, a choice point is a beat boundary.

## 6. Order of work

1. Finish and approve the main Trapping Rain Water cut (in progress in the original session).
2. Write `branches.json`: 15 clip storyboards with narration, using the table in section 2.
3. Voice them, then add `variant` behaviour to s03, s04, s06, s07 and s09, then snapshot each clip in both themes for review.
4. Render all the clips and QA them.
5. Site side: schema and checks, `ChoiceCard`, `choiceCrossed`, the dual-video player, the Choices toggle. Test it in the browser with the local manifest.
6. Pilot on Trapping Rain Water. If it lands well, add 3–5 choice points to every other film as part of its batch.

## 7. Cost and risks

- About 15 clips and 3 minutes of extra voice per film. That's roughly 40% more render time for each film that has choices.
- A question that's too easy gets ignored. Every wrong option should be a **mistake real learners make** (max instead of min, moving the taller side, forgetting to subtract the height), never a joke option.
- Mobile: two videos stacked costs memory. Only load the clip that was picked, and drop it once it has played.
