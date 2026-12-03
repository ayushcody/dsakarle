# Explorable pictures (the interactive images)

Every lesson already has **The Picture**: one static scene with handwritten Caveat callouts (`lesson.shape`). The explorable
picture makes that same picture tappable. No new image is drawn. It is the site's own scene and callouts, plus depth on demand.
Nothing moves until the learner asks. That restraint is what keeps it classy.

## Behaviour
1. **At rest.** The picture looks exactly as it does today. Each callout gets a small numbered marker (an 18 px circle,
   1.5 px `--coral` stroke, `--coral-ink` numeral). On first view, the markers pulse once in sequence (a 0.6 s ring, no
   loop) and then stay still. There is no pulse with reduced motion.
2. **Hover or focus** a marker or its callout. The target in the scene gets its role cue: the window bracket thickens, the pointer
   tag lifts 2 px, and the rest of the scene dims to 70%. Time: 0.16 s.
3. **Click, tap or Enter** opens a **popover** anchored to the target, in the site's tooltip and card style:
   - `--paper-raised`, 1 px `--rule-strong`, `--r-card`, `--shadow-2`, max width 340 px
   - title in Inter 600 16 px, body of 1–2 sentences in `--ink-2` 15/24
   - **a living detail:** a 3–5 s silent loop cut from the film, showing just this part moving (for example the window sliding one step).
     Rounded `--r-cell`, 16:9, muted, `playsinline`, looping, played only while the popover is open. With reduced motion, show the poster
     frame and a ▶ button.
   - links: **"Watch this in the film"** (opens the film at that chapter) and **"Step through it"** (opens the Stage at the
     matching frame)
   - "1 of 3" with ← → to walk the hotspots in order, like a guided tour
4. **Esc** or a click outside closes it and returns focus to the marker.

## Data (no change to the lesson schema)
Hotspots reuse `shape.callouts` (their `target` and `text`). The extra depth lives in the film manifest
(`content/films/<lesson>.json` → `picture`):
```json
"picture": [
  { "target": "window", "title": "The window",
    "body": "The numbers you're adding right now. It never grows past k.",
    "loop": { "light": ".../window.mp4", "dark": ".../window-dark.mp4", "poster": "..." },
    "film": { "chapter": 2 }, "stage": { "track": "fixed", "frame": 5 } }
]
```
- The order follows the callouts. A hotspot without a `picture` entry still opens a popover with only its callout text and links.
- Loops are cut from the rendered films (`production.md` → Loops), so they are pixel-identical in style.

## Accessibility
- Markers are `<button>`s with a visible focus ring (`--focus-ring`, 2 px with a 2 px offset) and at least a 40 px hit area (44 px on touch).
  The accessible name starts with the callout text ("the window, detail 1 of 3").
- The popover is `role="dialog"` with `aria-modal="false"`. Focus moves into it and returns on close. ← and → move between hotspots.
- The scene SVG keeps a text description (`<title>` / `aria-describedby`), so the picture still makes sense without the loops.
- Colour is never the only signal; the role cues come from `semantics.ts` as everywhere else.

## Mobile (< 640 px)
- Markers stay. Tapping one opens a **bottom sheet** instead of a popover: the same content, the loop full width, swipe or ← → to move between
  hotspots, and a drag handle to close.
- The picture never scrolls sideways. It scales to the width, as `ScenePicture` already does.

## Where explorable pictures appear
- **Lesson page, "The picture" section.** This is the main home. It replaces the static `ScenePicture` with `ExplorablePicture`, which draws the same scene.
- **Visualize algorithm page**, above the Stage. A compact version uses that track's first frame and its rules as hotspots, if the user wants it (decide in the pilot).
- **Pattern map / gym.** Not needed.
