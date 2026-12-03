# Film bible: DSA Karle's design language, on video

The site is calm and elegant (in the spirit of The Odin Project): warm stone neutrals, Inter, one coral accent, flat bordered
cards, and graph paper only where thinking happens. A film is that same Stage, enlarged and narrated. If a frame from a film
were dropped onto the site, it should look as if it belongs there.

Source of truth: `docs/DESIGN_SYSTEM.md` and `app/globals.css`. `K/scripts/film-theme.mjs` generates the film's CSS from them.
Never hard-code a hex value in a film.

## Canvas
- 1920×1080 at 30 fps. Draw the Stage at **2×** (`--film-scale: 2`): a 64 px cell on the site is 128 px in the film.
- Safe area: 96 px on the left and right, 80 px at the top and bottom. Nothing important goes outside it.
  Captions are rendered by the player, so keep the bottom 160 px free of key content.
- Render two files per film, `data-theme="light"` and `data-theme="dark"`, from one composition with identical timing.
  The player swaps them when the site theme changes.

## The frame layout (mirrors the Stage)
```
┌──────────────────────────────────────────────────────────────────────────┐
│ EYEBROW · LESSON                                         (chapter title) │  eyebrow 26px, ink-3, tracking .08em
│                                                                          │
│  ┌──────────── graph paper (paper-raised) ─────────────┐  THE RULES      │
│  │                                                     │  1 Start …      │  rule rail: 30px Inter,
│  │        scene (array / list / tree / graph …)        │  2 Add nums[r]  │  active rule = coral-ink
│  │        laid out by the site's layout code           │  3 Too big? …   │  with a 4px coral bar
│  │                                                     │                 │
│  └─────────────────────────────────────────────────────┘  WHAT IT REMEMBERS
│                                                           ▼ right   3     │  vars: JetBrains Mono 30px
│                                                           ▲ left    1     │
└──────────────────────────────────────────────────────────────────────────┘
```
- The scene panel is about 62% wide, and the rail and variables panel take about 30%. It uses the same 8 px card radius and 1 px `--rule` border as the site.
- In the lesson film, the hook, metaphor, recognise and recap beats use a **full-width page** layout: paper background, a centred column of about 1100 px, and no rail.

## Type (the site fonts, enlarged)
| Use | Font | Film size |
|---|---|---|
| Chapter or title card | Inter 600, -0.015em | 72–88 px |
| Eyebrow | Inter 600, uppercase, 0.08em | 24–26 px, `--ink-3` |
| Rule rail, card text | Inter 500 | 30–34 px |
| Values in cells, variables, code | JetBrains Mono 500/600 | 32–44 px |
| Margin notes (callouts) | Caveat 500 | 44–56 px, `--coral-ink` or `--ink-2` |
| Hero line (lesson film opener only) | Fraunces 600, opsz 144 | 96–120 px |
- No text smaller than **32 px** except the eyebrow (24 px minimum). At most 8 words of on-screen text per moment.
  The narration carries the explanation. Do not burn in subtitles; the player shows the VTT captions.

## Colour (meaning only; never decoration)
| Token / role | Means in a film |
|---|---|
| `--paper`, `--paper-raised`, `--paper-sunken` | background, the stage card, wells and code |
| `--ink`, `--ink-2`, `--ink-3` | text levels |
| `--coral-ink` | the single accent: the active rule, titles' accent word, "your turn" |
| `--role-ptr-a` / `--role-ptr-b` | pointer A (left/slow/lo/prev) ▲ and pointer B (right/fast/hi/curr) ▼ |
| `--role-focus` | the element being processed (solid ring) |
| `--role-compare` | being compared (dashed outline) |
| `--role-window` + wash | the active range (sketched bracket + tint) |
| `--role-visited` | processed (pencil hatching) |
| discarded | 35% opacity + strike |
| `--role-changed` | value just changed (0.3 s highlighter flash) |
| `--role-found` / `--found-ink` | the answer (✓) |
| `--role-error` / `--error-ink` | a violation (✕, zigzag) |
- Use role colours only through `semantics.ts` (bundled in `stage-geom.js`). Every role keeps its non-colour cue.
- Video compression flattens faint lines. In films, raise `--grid` to about 2× its site alpha (light 0.06, dark 0.07). This is the only token a film may adjust.

## Hand-drawn touch
The site's strokes are seeded, hand-sketched paths (`sketch.ts`: `sketchRect`, `sketchBracket`, `sketchArrow`, `zigzag`).
Films use the same functions with the same seeds (`hashSeed(id)`), so the wobble matches the site exactly. Margin notes in
Caveat "write on" left to right (a clip-path reveal over 0.4–0.6 s). This handwriting is the human voice of the brand, so use it
for 1–3 notes per scene and never for body text.

## Motion grammar (from `lib/motion.ts`)
| Change | Motion |
|---|---|
| Position (cells, nodes, pointer tags) | spring feel: GSAP `power3.out` 0.45–0.6 s (site: stiffness 300, damping 30) |
| Small tags | snappier: `power3.out` 0.3 s |
| Colour or opacity | 0.16 s `power1.out` |
| "Changed" flash | 0.3 s highlighter sweep |
| Brackets, arrows, links | draw on with stroke-dashoffset, 0.4–0.6 s |
| Margin notes | write on 0.4–0.6 s |
| Scene to scene | 0.3 s crossfade, or a match cut on the shared scene |
| Camera | 2D only: pan or zoom ≤ 1.25×, 0.8–1.2 s `power2.inOut`, used to point at one cell and come back |
- Rhythm: one tracer frame per narration sentence. Each visual change lands on its spoken word (cue), and the result holds
  for at least 1.2 s. Nothing is static for more than about 4 s; a slow 1–2% camera drift is enough.
- Never use: bounces larger than 5%, whooshes, particles, glows, lens flares, kinetic typography, logo stingers, or 3D.

## Sound
Narration only, mixed to −16 LUFS. There is no music bed; the site is calm. Optional: one soft pencil "tick" (≤ −30 dB under the voice)
when a margin note writes on. Every audio rule in `~/.claude/CLAUDE.md` applies.

## Title and end cards
- **Open (2–3 s):** the glyph tile from the site (`components/glyph`, exported as SVG), the eyebrow (lesson), and the title. Short and quiet.
- **End (3–4 s):** "Your turn." in Inter 600, with "Step through it, then try your own input." under it in `--ink-2`. The site shows the real
  buttons under the player; the film never fakes a button.
- No logo animation. A small "DSA Karle" wordmark sits in the bottom-right of the end card only.
