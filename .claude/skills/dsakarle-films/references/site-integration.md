# Putting films and explorable pictures into the site

**Principle: the film is one more way into the Stage, not a video page.** It sits inside the existing surfaces, uses the
existing controls, and always hands the learner back to the interactive. No YouTube chrome, no autoplay with sound, no
modal video lightboxes.

## 1. The Film tab in the Stage (`components/stage/Stage.tsx`)
The Stage's `SegmentedControl` gains a first option: **Film · 1:24 | Watch it run | Try your own**.
- The default stays **Watch it run** (the site is about doing). Film is one click away, and its duration tells the learner the cost.
- The Film view replaces the scene area with `FilmPlayer` in the same card (same radius, border and `paper-raised`). The right
  column keeps the **Rule Rail**, which now follows the film: the active rule lights up exactly as it does when stepping. The
  film is the Stage, narrated, so the familiar layout does the explaining.

### FilmPlayer (`components/film/FilmPlayer.tsx`)
- A native `<video>` with custom controls built from the Stage's `Controls.tsx` style:
  - ⟲ Back 5 s, Play/Pause, a scrubber with chapter ticks, and the time
  - speed 0.75 / 1 / 1.25 / 1.5 (the same segmented style as 0.5× 1× 2×)
  - CC, Transcript and Fullscreen
- **Theme-matched sources.** Pick `light` or `dark` from the resolved theme. When the theme toggles, swap `src`, keep `currentTime`
  and play state, and crossfade 160 ms (poster over video while it loads).
- `preload="none"` with a poster (no layout shift: a fixed 16:9 aspect box), 1080p or 720p chosen by `matchMedia` and the
  connection, `playsinline`, and never `autoplay` with sound.
- **Keyboard:** Space plays or pauses, ←/→ jump to the previous or next chapter, `,`/`.` move ±5 s, C toggles captions,
  F toggles fullscreen. Focus stays inside the Stage card.
- **Captions:** WebVTT `<track>`, styled with `::cue` (Inter, `--ink` on a 70% `--paper` plate). They are off by default; the CC preference
  is remembered in `localStorage`.
- **Transcript:** a `Disclosure` under the player, with the narration grouped by chapter. Each line is a button that seeks to it.

### Chapter rail
Under the player is a row of chips, one per chapter (for example "Fill · Slide · Best"), showing the active one. The Rule Rail
keeps showing rules, so chapters are the film's coarse navigation and rules are the fine one.

### Predict pauses (the film stays interactive)
When Predict is on (the Stage's existing toggle), the player pauses at each `predicts[].t` and shows the existing **PredictPrompt**
as an overlay in the lower third of the player, using the same question, options, hint and why. After the learner answers, the
"why" appears and the film resumes on Continue. With Predict off, the film plays through (the file already holds those
moments for 4–6 s).

### Step through from here (the signature handoff)
Whenever the film is paused, a secondary button shows: **Step through from here →**.
- It looks up `sync` to find the tracer frame at `currentTime` (the last sync entry with `t ≤ currentTime`).
- It switches the Stage to **Watch it run** at that frame, via the walkthrough store's go-to-step.
- The scene appears in the same place, with the same values and the same rule lit, so the handoff feels like the film "becoming
  interactive". A 160 ms crossfade is enough, because both draw from the same layout code.
- It also works the other way: in Watch it run, a quiet link "Watch this part in the film" seeks the film to the first `sync.t` of the current frame.

When the film ends, the end card is shown in the video and the real buttons appear beneath it: **Step through it** (primary) and **Try your own** (secondary).

## 2. Lesson pages (`components/lesson/*`)
- **HookSection.** Add a compact "Watch the 4-min film" card under the hook: the poster, a play glyph, the duration, and chapter
  names in `--ink-3`. Clicking it expands the player in place (it is not a modal).
- **PictureSection.** Replace `ScenePicture` with `ExplorablePicture` (`references/explorable-picture.md`).
- **WatchSection.** The Stage gains the Film tab as above, using that track's short.
- `LessonContents` (the right-hand table of contents) gets nothing new; the film is part of existing sections.

## 3. /visualize gallery (`components/visualize/VisualGallery.tsx`)
- Each algorithm row or card gets a quiet duration chip ("1:24", `t-caption`, `--ink-3`) when a film exists.
- **Hover loop.** On hover or keyboard focus (desktop, `(hover: hover)`, reduced motion off, `saveData` off), a 3–5 s silent loop
  fades in over a small preview area at the card's right edge. It is lazy-loaded with an IntersectionObserver and never preloaded.
  Nothing plays on touch devices.
- No other change. The gallery stays a calm list.

## 4. Data and schema
- Add `content/films/<id-with-slash-as-double-underscore>.json`, one per film, validated by a Zod schema in `lib/content-schema.ts`
  that runs in `npm run validate`.
  ```ts
  Film = {
    id: string, kind: 'short' | 'lesson', lesson: string, track?: string,
    duration: number, voice: string, updated: string,            // ISO date
    sources: { light: { '1080': url, '720': url }, dark: { '1080': url, '720': url } },
    poster: { light: url, dark: url },
    captions: { en: url },
    transcript: Array<{ t: number, chapter: number, text: string }>,
    chapters: Array<{ title: string, t: number }>,
    sync?: Array<{ t: number, frame: number }>,                   // shorts and the lesson's main track
    predicts?: Array<{ t: number, frame: number, tag: string }>,
    loops?: { gallery?: Loop, picture?: Record<string, Loop> },
    picture?: Array<{ target, title, body, loop?: Loop, film?: { chapter }, stage?: { track, frame } }>,
  }
  ```
- Add `lib/films.ts` (server-only): `getFilm(tracer)` and `getLessonFilm(slug)`. A missing film means no Film tab or card is
  shown. No placeholder and no "coming soon" (the site's honest-status rule).
- The validator also checks that `sync` frames exist in the tracer's guided run, that `predicts` tags are in the lesson's track
  tags, and that every chapter `t` is less than `duration`.

## 5. SEO and sharing
- `VideoObject` JSON-LD on lesson and algorithm pages: `name`, `description`, `thumbnailUrl`, `uploadDate`, `duration`
  (ISO 8601), `contentUrl`, and `hasPart` → `Clip` per chapter (`startOffset`, `endOffset`, `name`, `url` with `#t=`).
- Add video entries to `app/sitemap.ts`. The OG image stays as it is.

## 6. Quality bars for the components
- Lighthouse: no CLS from the player (a fixed aspect box), and no video bytes before interaction except the gallery loops on hover.
- axe has 0 violations. Every control is ≥ 40 px (44 px on touch). The focus ring is visible.
- Playwright: open a film, play, pause, "Step through from here" lands on the right frame, the theme swap keeps the time, a predict
  pause appears and resumes, and Esc closes a hotspot popover.
- Reduced motion: no hover loops, no marker pulse, and the player still works.
