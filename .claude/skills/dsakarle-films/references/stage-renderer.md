# The film kit: one renderer for every film

Build this once, in the pilot, at `films/_kit/` (committed; only `node_modules/` is ignored). Every film imports it, which is what keeps 98 films
in one design language. Agents making films never edit the kit.

```
_kit/
  stage-geom.js      generated: node K/scripts/bundle-stage.mjs _kit/stage-geom.js        (site layout + sketch + semantics)
  film-theme.css     generated: node K/scripts/film-theme.mjs _kit                        (tokens, both themes, fonts, graph paper)
  fonts/             generated: the four site woff2 files
  film-stage.js      draws a Scene into an SVG and tweens frame → frame
  chrome.js          title card, rule rail, vars panel, margin notes, predict card, cost bar, end card, page layout
  character.js       optional learner rig, re-skinned to tokens (from LV/templates/character) — not built yet
  build-film.mjs     storyboard + trace + word timings → a HyperFrames project + film manifest
  check-storyboard.mjs  storyboard checker (frames, cues, predicts, rule names, numbers vs trace, est. length)
  lib/               plan.mjs (pure timing planner), film-runtime.js (mountFilm → renderAt(t)), fit.js, glyph.mjs
  template/          HyperFrames project skeleton (index.html, gsap 3.15 vendored in template/vendor/)
  gallery.html       every scene kind from 12 real traces, light + dark, ?solo=1 view for screenshots
  scripts/           gallery-export/serve/shots.mjs (same-pixels check), build-selftest.mjs, build-stills.mjs
```

## film-stage.js: the contract
```js
import * as G from './stage-geom.js'          // layoutScene, resolveTarget, sketchRect, sketchBracket, hashSeed, semantics…
export function createStage(svg, { scale = 2, density = 'comfortable', width?, paper = true, minNoteRows? }) → {
  draw(sceneA, sceneB = sceneA, p = 1),   // pure: interpolation A→B at p∈[0,1]; draw(A,B,0) ≡ draw(A), draw(A,B,1) ≡ draw(B)
  size(scene) → {w, h},
  target(scene, 'cell:3' | 'node:n2' | 'ptr:left' | 'window' | 'bucket:1' | 'p1:cell:2') → {x, y, w, h},  // notes, camera
  texts(scene) → [{text, px, exempt, what}],   // build-film enforces the 32 px floor with this
  render(a, b, p) → {w, h, body},              // same output as an SVG string (usable in Node)
}
```
- **Geometry:** always call `G.layoutScene(scene, density)` (or the per-kind `layoutX`) and multiply by `scale`. Never position by hand.
- **Identity tweening:** match elements between frame A and frame B by identity, then tween position, size, opacity and role.
  - array cells by index (values cross-fade when they change)
  - list, tree and graph nodes by `id`
  - pointers by `name`
  - hash entries by `key`
  - stack items by position from the bottom
  - grid cells by `row,col`
  - call frames by `id`
  An element that appears fades and rises 12 px; one that leaves fades out. A link redraws with dashoffset.
- **Roles:** colours and cues come from the bundled `semantics.ts` (`resolveShapeLook`, `ROLE_LABEL`, …). This gives a ring for
  focus, dashes for compare, a bracket and wash for window, hatching for visited, a strike for discarded, a flash for changed,
  ✓ for found, and ✕ plus zigzag for error. They are drawn with `sketch.ts` paths and seeded with `hashSeed(id)`.
- **Scene kinds to cover:** `array`, `linked-list`, `hash-map`, `stack`, `tree`, `graph`, `grid`, `call-tree`, and `composite`
  (row or column of parts with titles). Use `grep -n "kind: '" lib/engine/types.ts` for the current list.
- **Determinism:** it is a pure function of its inputs. There is no `Math.random`, `Date` or rAF; randomness comes only from the seeded `mulberry32`.
  No layout measurement happens at draw time. Text widths come from the layout code, which is font-metric-free.
- **Test page:** `_kit/gallery.html` renders every scene kind from real traces (the first and last frames of 10 tracers) in both themes.
  Screenshot it beside the live site at the same frame. They must match, apart from scale. This is the "same pixels" check.

## Text floor and layouts (as built)
- **32 px floor.** Every stage text renders at ≥ 32 px on the 1920×1080 canvas (no exemptions; eyebrows ≥ 24 px). `lib/fit.js`
  solves scale and floored label size together, cropped to what the scene draws; labels that hang off shapes slide outward,
  shapes that hold text grow around it, keeping the site's centres. `build-film` fails on anything smaller.
- **Panel or wide stage.** Each track picks its layout automatically: the 62% panel with the side rail, or — when the floored
  scene can't fit, or would draw below 0.4× while the wide stage draws it ≥ 1.5× larger — the **wide stage**: the scene uses the
  full safe width, and the rules (a stepper with the active rule in full) and "what it remembers" sit in a strip beneath.
- **Cards lift the scene.** While a predict or cost card is up, the camera pans the scene up so the card hides nothing.
- **Pictures.** `beat.still: "lesson:shape.scene"` draws the lesson's picture with `shape.callouts` placed by the site's own
  `planNotes` / `assignNotesToParts`, writing on at cues named after their targets.
- **Cost card.** On stage and page beats, at a `cost` cue. A lesson film uses the lesson `template`; a short uses it only if it
  is the template's tracer, otherwise its own top-level `cost: {time, space}` (or no card).

## chrome.js: the pieces around the scene
| Piece | Spec |
|---|---|
| `titleCard(glyph, eyebrow, title)` | glyph tile SVG exported from `components/glyph`, eyebrow, Inter 600 title, held for 2 s |
| `ruleRail(anchors, activeAt)` | numbered rules; the active one is `--coral-ink` with a 4 px coral bar; past ones are `--ink-2`, future ones `--ink-3` |
| `varsPanel(varsSpec, values)` | ▲/▼ pointer glyphs in role colours and mono values; a change flashes `--role-changed` |
| `note(target, text)` | Caveat margin note with a sketched arrow to the target; writes on |
| `predictCard(prompt, options)` | sunken card with "Pause and guess", held 4–6 s; the site overlays the real PredictPrompt here |
| `costBar(time, space)` | two thin bars and a "n doubles → work doubles" demo |
| `page(...)` | the full-width layout for hook, metaphor, recognise and recap beats |
| `endCard()` | "Your turn." |

## build-film.mjs: what it produces
1. `video/index.html`: one root composition (`data-composition-id="main"`) holding one full-length clip and **one** paused GSAP
   timeline registered as `window.__timelines.main`. Its `onUpdate` (and the runtime's `hf-seek` event) calls a pure
   `renderAt(t)` that draws the stage, rail, vars, notes and cards. No sub-compositions: in HyperFrames 0.10 a host/scene id
   mismatch costs a 45 s wait per scene on render. Frame N becomes active on its `fN` cue word with a 0.5 s tween.
   The theme is a composition variable (`theme`: light | dark) declared on `<html data-composition-variables>`.
2. `video/assets/`: the kit files, vendored gsap, fonts, `data/<track>.trace.json`, `film-data.js`; plus `hyperframes.json`,
   `meta.json` and a `package.json` with `lint`, `render:light`, `render:dark`. Per-beat `<audio id data-start data-duration
   data-volume>` is inlined when `audio/<beat>.wav` exists.
3. `out/manifest.partial.json` holds chapters, sync (film t → frame), predicts and duration. `production.md` completes it
   with media URLs into `content/films/<id>.json`.
Without `build/words/<beat>.json` it estimates timing at 155 wpm (+0.5 s air per beat, 5 s predict hold) and marks the
manifest `estimated: true`. It fails loudly (exit 1, every problem listed) on: a missing `fN` cue for a shown frame, frames
going backwards (per track), a frame outside the trace, a predict tag not in `trace.predicts`, a predict frame in the middle of
a beat, a cue phrase not in the narration, cues out of frame order, an unknown `r_<anchor>`, a `split` layout (not built yet),
and any text under 32 px on canvas (eyebrow under 24).
Check a build with `npx hyperframes lint` (0 errors) and `npx hyperframes check` (runtime, contrast, layout).
Stills: `node films/_kit/scripts/build-stills.mjs <film>/video <outDir> --chapters` (or `--at 1.5,8,…`).
