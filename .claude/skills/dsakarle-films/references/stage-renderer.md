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
  character.js       optional learner rig, re-skinned to tokens (from LV/templates/character)
  build-film.mjs     storyboard + trace + word timings → a HyperFrames project + film manifest
  template/          HyperFrames project skeleton (index.html, gsap vendored locally)
```

## film-stage.js: the contract
```js
import * as G from './stage-geom.js'          // layoutScene, resolveTarget, sketchRect, sketchBracket, hashSeed, semantics…
export function Stage(svg, { scale = 2, density = 'comfortable' }) → {
  // Pure in t. Draws the interpolation between frames a and b at progress p (0..1).
  draw(sceneA, sceneB, p, opts?) ,
  target(scene, 'cell:3' | 'node:n2' | 'ptr:left' | 'window' | 'bucket:1') → {x, y, w, h}   // for notes and camera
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
1. `video/index.html` plus per-scene sub-compositions, each with one paused GSAP timeline that drives `Stage.draw` from the
   cue times. Frame N becomes active on its `fN` cue word.
2. `video/assets/`: the kit files plus `trace.json`.
3. `out/manifest.partial.json` holds chapters, sync (film t → frame), predicts and duration. `production.md` completes it
   with media URLs into `content/films/<id>.json`.
It fails loudly on a missing cue, a frame shown out of order, or text under 32 px.
