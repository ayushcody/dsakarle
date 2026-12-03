// DSA Karle film kit: the chrome around the scene (title card, rule rail, vars panel, margin notes,
// predict card, cost bar, full-width page, end card).
//
// Every piece is a pure function of (data, progress) → a fresh DOM element, positioned in the
// 1920×1080 canvas. No Math.random, Date, rAF, timers or layout measurement: the same inputs
// always build the same DOM, so any frame can be rendered on its own (HyperFrames seeks).
// Colours and fonts come only from the site tokens (film-theme.css) through CSS variables.
//
// Browser ESM. The module has no top-level DOM access, so node can import it for TYPE/LAYOUT/CHROME_CSS.

import { VAR_VISUAL, hashSeed, sketchArrow } from './stage-geom.js'

// ---------------------------------------------------------------- canvas, layout, type

export const CANVAS = { w: 1920, h: 1080 }

/** Safe area (design-language.md → Canvas). Key content stays above y = h - captionBand. */
export const SAFE = { l: 96, r: 96, t: 80, b: 80, captionBand: 160 }

/** The Stage frame layout, in canvas px: scene panel ~62% of the safe width, rail + vars ~30%. */
export const LAYOUT = (() => {
  const x0 = SAFE.l
  const x1 = CANVAS.w - SAFE.r
  const top = SAFE.t + 52 // header row (eyebrow + chapter) sits on SAFE.t
  const bottom = CANVAS.h - SAFE.captionBand
  const panelW = Math.round((x1 - x0) * 0.62)
  const gap = 56
  return {
    header: { x: x0, y: SAFE.t, w: x1 - x0, h: 40 },
    panel: { x: x0, y: top, w: panelW, h: bottom - top },
    side: { x: x0 + panelW + gap, y: top, w: x1 - x0 - panelW - gap, h: bottom - top },
    page: { x: Math.round((CANVAS.w - 1100) / 2), y: SAFE.t, w: 1100, h: bottom - SAFE.t },
  }
})()

/**
 * Every on-screen font size the chrome uses, in canvas px. build-film.mjs checks these (and any
 * storyboard override) against the floor: 32 px, except eyebrow-class keys (24 px).
 */
export const TYPE = {
  eyebrow: 26, // uppercase labels: lesson eyebrow, chapter, "The rules", "What it remembers"
  title: 84, // title card
  page: 72, // page heading
  hero: 112, // page hero line (Fraunces, lesson opener)
  pageLine: 40, // page body lines
  rule: 32, // rule rail text
  ruleNum: 32, // rule rail number
  varName: 32,
  varValue: 36,
  note: 52, // Caveat margin note
  card: 40, // predict card prompt
  cardOption: 34,
  cost: 36,
  endTitle: 104,
  endLine: 40,
  wordmark: 32,
}
/** Keys allowed to go down to 24 px. */
export const EYEBROW_KEYS = new Set(['eyebrow'])
export const MIN_TEXT = 32
export const MIN_EYEBROW = 24

/** Check a {key: px} map against the floors; returns a list of human-readable problems. */
export function checkType(sizes, where = 'type') {
  const bad = []
  for (const [k, px] of Object.entries(sizes)) {
    const min = EYEBROW_KEYS.has(k) || /eyebrow/i.test(k) ? MIN_EYEBROW : MIN_TEXT
    if (typeof px !== 'number' || !(px >= min)) bad.push(`${where}.${k} = ${px} px (minimum ${min} px)`)
  }
  return bad
}

// ---------------------------------------------------------------- motion helpers (pure)

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
/** GSAP power3.out / power1.out / power2.inOut, as plain functions. */
export const ease = {
  out3: (p) => 1 - Math.pow(1 - clamp01(p), 3),
  out1: (p) => 1 - Math.pow(1 - clamp01(p), 2),
  inOut2: (p) => {
    p = clamp01(p)
    return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
  },
}
/** Progress of `t` through [t0, t0 + dur]. */
export const span = (t, t0, dur) => clamp01((t - t0) / dur)

// ---------------------------------------------------------------- DOM helper

function h(tag, props = {}, ...kids) {
  const svg = ['svg', 'path', 'g', 'circle', 'rect', 'line', 'title'].includes(tag)
  const el = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue
    if (k === 'style' && typeof v === 'object') Object.assign(el.style, v)
    else if (k === 'class') el.setAttribute('class', v)
    else if (k === 'text') el.textContent = v
    else if (k === 'html') el.innerHTML = v
    else el.setAttribute(k, v === true ? '' : String(v))
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid)
  return el
}
const px = (n) => `${Math.round(n * 100) / 100}px`
const box = (b) => ({ left: px(b.x), top: px(b.y), width: px(b.w), height: px(b.h) })

// ---------------------------------------------------------------- CSS (inlined into index.html by build-film)

export const CHROME_CSS = `
.fk-abs { position: absolute; box-sizing: border-box; }
.fk-eyebrow { font: 600 ${TYPE.eyebrow}px/1.2 var(--font-sans); text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-3); margin: 0; }
.fk-card { background: var(--paper-raised); border: 1px solid var(--rule); border-radius: var(--r-card); }
.fk-panel { overflow: hidden; }
.fk-graph { background-color: var(--paper-raised);
  background-image: linear-gradient(to right, var(--grid) 1px, transparent 1px), linear-gradient(to bottom, var(--grid) 1px, transparent 1px);
  background-size: 48px 48px; }
.fk-rail ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.fk-rail li { display: flex; align-items: baseline; gap: 18px; padding: 6px 0 6px 20px; border-left: 4px solid var(--rule);
  font: 500 ${TYPE.rule}px/1.3 var(--font-sans); }
.fk-rail li .n { font: 500 ${TYPE.ruleNum}px/1.3 var(--font-mono); width: 28px; flex-shrink: 0; font-variant-numeric: tabular-nums; }
.fk-rail li.active { border-left-color: var(--coral); color: var(--coral-ink); font-weight: 600; }
.fk-rail li.past { color: var(--ink-2); }
.fk-rail li.future { color: var(--ink-3); }
.fk-vars dl { margin: 0; border-top: 1px solid var(--rule); }
.fk-vars .row { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 60px; border-bottom: 1px solid var(--rule); }
.fk-vars dt { font: 500 ${TYPE.varName}px/1 var(--font-mono); color: var(--ink-3); display: flex; gap: 12px; align-items: baseline; white-space: nowrap; }
.fk-vars dt .g { font-weight: 700; }
.fk-vars dd { margin: 0; position: relative; font: 600 ${TYPE.varValue}px/1 var(--font-mono); font-variant-numeric: tabular-nums; white-space: nowrap; }
.fk-vars dd .flash { position: absolute; inset: -6px -10px; border-radius: var(--r-cell); background: var(--role-changed); }
.fk-vars dd .v { position: relative; }
.fk-note { font: 500 ${TYPE.note}px/1.05 var(--font-hand); white-space: nowrap; }
.fk-predict { background: var(--paper-sunken); border: 1px solid var(--rule-strong); border-radius: var(--r-card); padding: 28px 36px; }
.fk-predict .q { font: 600 ${TYPE.card}px/1.25 var(--font-sans); color: var(--ink); margin: 10px 0 20px; }
.fk-predict .opts { display: flex; gap: 16px; flex-wrap: wrap; }
.fk-predict .opt { font: 500 ${TYPE.cardOption}px/1.2 var(--font-sans); color: var(--ink-2); border: 1px solid var(--rule-strong); border-radius: var(--r-control); padding: 10px 18px; background: var(--paper-raised); }
.fk-cost { display: flex; flex-direction: column; gap: 20px; }
.fk-cost .r { display: grid; grid-template-columns: 150px 1fr 220px; align-items: center; gap: 24px; font: 500 ${TYPE.cost}px/1 var(--font-sans); color: var(--ink-2); }
.fk-cost .bar { height: 14px; border-radius: 999px; background: var(--paper-sunken); border: 1px solid var(--rule); position: relative; overflow: hidden; }
.fk-cost .bar i { position: absolute; left: 0; top: 0; bottom: 0; background: var(--coral); border-radius: 999px; }
.fk-cost .o { font: 600 ${TYPE.cost}px/1 var(--font-mono); color: var(--ink); text-align: right; }
.fk-page h1 { font: 600 ${TYPE.page}px/1.12 var(--font-sans); letter-spacing: -0.015em; color: var(--ink); margin: 18px 0 36px; }
.fk-page h1.hero { font: 600 ${TYPE.hero}px/1.04 var(--font-serif); font-variation-settings: "opsz" 144; letter-spacing: -0.02em; }
.fk-page p { font: 500 ${TYPE.pageLine}px/1.4 var(--font-sans); color: var(--ink-2); margin: 0 0 22px; }
.fk-page p.hand { font: 500 ${TYPE.note}px/1.15 var(--font-hand); color: var(--coral-ink); }
`

// ---------------------------------------------------------------- glyph tile (title card)

/** The site's GlyphTile, from pre-exported glyph data ({paths, dashed?, dots?, title}); coral pen on a raised tile. */
export function glyphTile(glyph, size = 200) {
  const tile = h('div', { class: 'fk-card', style: { width: px(size), height: px(size), display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--coral)' } })
  if (!glyph) return tile
  const sw = 1.25 // Glyph.strokeForSize(≥96)
  const dash = `${sw * 0.9} ${sw * 1.7}`
  const svg = h('svg', { viewBox: '0 0 24 24', width: size * 0.62, height: size * 0.62, fill: 'none', stroke: 'currentColor', 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', role: 'img', 'aria-label': glyph.title || '' })
  // Second, fainter pass nudged off-register (Glyph draws it at sizes ≥ 72).
  const ghost = h('g', { opacity: 0.25, 'stroke-width': sw * 0.55, transform: 'translate(-0.25 0.3) rotate(1.6 12 12)' })
  for (const d of glyph.paths || []) ghost.append(h('path', { d }))
  for (const d of glyph.dashed || []) ghost.append(h('path', { d, 'stroke-dasharray': dash }))
  svg.append(ghost)
  for (const d of glyph.dashed || []) svg.append(h('path', { d, 'stroke-dasharray': dash, opacity: 0.7 }))
  for (const d of glyph.paths || []) svg.append(h('path', { d }))
  for (const [cx, cy] of glyph.dots || []) svg.append(h('circle', { cx, cy, r: Math.max(1.1, sw * 0.68), fill: 'currentColor', stroke: 'none' }))
  tile.append(svg)
  return tile
}

// ---------------------------------------------------------------- pieces

/**
 * Title card: glyph tile, eyebrow, title. Static (the first frame is the thumbnail); `p` (0..1) is unused.
 * @param glyph {paths, dashed?, dots?, title} or null
 */
export function titleCard(glyph, eyebrow, title, p = 1) {
  // Fully on screen from the very first frame (it is the thumbnail) and still: "short and quiet".
  // `p` is accepted for symmetry with the other pieces; the card's fade-out is the caller's crossfade.
  const a = 1
  const b = 1
  return h('div', { class: 'fk-abs', style: { inset: '0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '40px', paddingBottom: px(SAFE.captionBand - SAFE.b) } },
    h('div', { style: { opacity: a } }, glyphTile(glyph, 200)),
    h('div', { style: { transform: `translateY(${(1 - b) * 12}px)`, textAlign: 'center' } },
      eyebrow ? h('p', { class: 'fk-eyebrow', text: eyebrow }) : null,
      h('h1', { text: title, style: { font: `600 ${TYPE.title}px/1.1 var(--font-sans)`, letterSpacing: '-0.015em', color: 'var(--ink)', margin: '16px 0 0', maxWidth: '1500px' } })))
}

/**
 * Rule rail: numbered rules; active = --coral-ink, 4 px coral bar, weight 600; past (earlier in the rail) --ink-2;
 * future --ink-3. Position is the non-colour cue, plus the bar and weight.
 * @param anchors {id: text} (rail order) or [[id, text]]
 * @param activeAt the active anchor id (trace.frames[N].at)
 * @param opts {p} 0..1 since the rule changed: the bar draws down over the first 0.16 s worth of p.
 *             {reveal} {anchorId: 0..1}: rules being written in as the narration names them (missing = shown).
 */
export function ruleRail(anchors, activeAt, opts = {}) {
  const entries = Array.isArray(anchors) ? anchors : Object.entries(anchors || {})
  const ai = entries.findIndex(([id]) => id === activeAt)
  const p = opts.p === undefined ? 1 : clamp01(opts.p)
  const ol = h('ol')
  entries.forEach(([id, text], i) => {
    const state = i === ai ? 'active' : ai >= 0 && i < ai ? 'past' : 'future'
    const rv = opts.reveal && opts.reveal[id] !== undefined ? ease.out3(opts.reveal[id]) : 1
    const li = h('li', { class: state, 'aria-current': state === 'active' ? 'step' : undefined, style: rv < 1 ? { opacity: rv, transform: `translateY(${(1 - rv) * 12}px)` } : undefined },
      h('span', { class: 'n', text: String(i + 1) }), h('span', { text }))
    if (state === 'active' && p < 1) {
      // Draw the coral bar down: a gradient would be decoration, so use the border colour + a cover.
      li.style.borderLeftColor = 'var(--rule)'
      li.style.position = 'relative'
      li.append(h('i', { style: { position: 'absolute', left: '-4px', top: '0', width: '4px', height: `${ease.out3(p) * 100}%`, background: 'var(--coral)' } }))
    }
    ol.append(li)
  })
  return h('section', { class: 'fk-rail' }, h('h3', { class: 'fk-eyebrow', text: 'The rules', style: { marginBottom: '14px' } }), ol)
}

function showVal(v) {
  if (v === null || v === undefined) return '—'
  if (Array.isArray(v)) return `[${v.map(showVal).join(', ')}]`
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  return String(v)
}

/**
 * "What it remembers": ▲/▼/★ glyphs in role colours, mono values. A value that differs from `opts.prev`
 * gets the --role-changed highlighter, fading over 0.3 s of `opts.since` (seconds since the frame became active).
 */
export function varsPanel(varsSpec, values, opts = {}) {
  const prev = opts.prev
  const since = opts.since === undefined ? 1e9 : opts.since
  const dl = h('dl')
  for (const spec of varsSpec || []) {
    const vis = VAR_VISUAL[spec.role] || VAR_VISUAL.value
    const shown = showVal(values?.[spec.name])
    const changed = prev && showVal(prev[spec.name]) !== shown
    const flash = changed ? 0.85 * (1 - clamp01(since / 0.3)) : 0
    const glyph = vis.cue && vis.cue.glyph
    // ★ (best) in --amber is 2.3:1 on paper; on video use the amber text token so the glyph reads.
    const glyphColor = spec.role === 'best' ? 'var(--amber-ink)' : vis.stroke
    dl.append(h('div', { class: 'row' },
      h('dt', {}, glyph ? h('span', { class: 'g', 'aria-hidden': 'true', text: glyph, style: { color: glyphColor } }) : null, h('span', { text: spec.label || spec.name })),
      h('dd', { style: { color: vis.text } },
        flash > 0 ? h('span', { class: 'flash', style: { opacity: flash } }) : null,
        h('span', { class: 'v', text: shown }))))
  }
  return h('section', { class: 'fk-vars', 'aria-label': 'Variables' }, h('h3', { class: 'fk-eyebrow', text: 'What it remembers', style: { marginBottom: '12px' } }), dl)
}

/**
 * Where a margin note's text goes: beside `target` on `side`, clamped into `bounds`, and moved outward
 * past any rect in `avoid` (notes already placed this frame). Text width is estimated, never measured.
 * @returns {x, y, w, h} the text box in canvas px
 */
export function notePlace(target, text, opts = {}) {
  const side = opts.side || 'above'
  const size = opts.size || TYPE.note
  const w = Math.max(60, text.length * size * 0.42) // Caveat averages ~0.42 em per glyph
  const hgt = size * 1.05
  const cx = target.x + target.w / 2
  const cy = target.y + target.h / 2
  const gap = opts.gap ?? 70
  let tx, ty
  if (side === 'above') { tx = cx + 40; ty = target.y - gap - hgt }
  else if (side === 'below') { tx = cx + 40; ty = target.y + target.h + gap }
  else if (side === 'left') { tx = target.x - gap - w; ty = cy - hgt - 30 }
  else { tx = target.x + target.w + gap; ty = cy - hgt - 30 }
  tx += opts.dx || 0
  ty += opts.dy || 0
  const bnd = opts.bounds || { x: SAFE.l, y: SAFE.t, w: CANVAS.w - SAFE.l - SAFE.r, h: CANVAS.h - SAFE.t - SAFE.captionBand }
  const clampX = (x) => Math.min(Math.max(x, bnd.x + 8), bnd.x + bnd.w - w - 8)
  const clampY = (y) => Math.min(Math.max(y, bnd.y + 8), bnd.y + bnd.h - hgt - 8)
  tx = clampX(tx)
  ty = clampY(ty)
  const hit = (y) => (opts.avoid || []).find((r) => tx < r.x + r.w && tx + w > r.x && y < r.y + r.h + 6 && y + hgt + 6 > r.y)
  const dir = side === 'above' ? -1 : 1
  for (let i = 0; i < 8; i++) {
    const r = hit(ty)
    if (!r) break
    const ny = clampY(dir < 0 ? r.y - hgt - 8 : r.y + r.h + 8)
    if (ny === ty) break
    ty = ny
  }
  return { x: tx, y: ty, w, h: hgt }
}

/**
 * Margin note: Caveat text with a sketched arrow (stage-geom sketchArrow, seeded by the text) to `target`.
 * Writes on left to right (clip-path) over p ∈ [0, 0.6], the arrow draws over [0.4, 1].
 * @param target {x, y, w, h} in canvas px (the box the arrow points at)
 * @param opts {p, side: 'above'|'below'|'left'|'right', dx, dy, size, bounds:{x,y,w,h}, tone: 'coral'|'ink',
 *              avoid: rects of notes already placed (this note's rect is appended)}
 */
export function note(target, text, opts = {}) {
  const p = opts.p === undefined ? 1 : clamp01(opts.p)
  const side = opts.side || 'above'
  const pl = notePlace(target, text, opts)
  if (opts.avoid) opts.avoid.push(pl)
  const tx = pl.x
  const ty = pl.y
  const estW = pl.w
  const estH = pl.h
  const cx = target.x + target.w / 2
  const cy = target.y + target.h / 2
  // Arrow: from the text's nearest edge to the target's nearest edge.
  const from = { x: Math.min(Math.max(cx, tx + 10), tx + estW - 10), y: ty > target.y ? ty - 6 : ty + estH + 6 }
  if (side === 'left') { from.x = tx + estW + 8; from.y = ty + estH / 2 }
  if (side === 'right') { from.x = tx - 8; from.y = ty + estH / 2 }
  const to = {
    x: Math.min(Math.max(from.x, target.x + 6), target.x + target.w - 6),
    y: from.y < target.y ? target.y - 8 : from.y > target.y + target.h ? target.y + target.h + 8 : cy,
  }
  if (side === 'left') { to.x = target.x - 8; to.y = cy }
  if (side === 'right') { to.x = target.x + target.w + 8; to.y = cy }
  const seed = hashSeed(text)
  const d = sketchArrow(from, to, { seed, curve: 0.12 })
  const nums = d.match(/-?\d+(\.\d+)?/g).map(Number) // M ax ay Q cx cy bx by
  const [qx, qy, bx, by] = nums.slice(2, 6)
  const ang = Math.atan2(by - qy, bx - qx)
  const hl = 16
  const head = (s) => `M${bx - hl * Math.cos(ang + s * 0.5)} ${by - hl * Math.sin(ang + s * 0.5)}L${bx} ${by}`
  const color = opts.tone === 'ink' ? 'var(--ink-2)' : 'var(--coral-ink)'
  const wp = ease.out1(p / 0.6)
  const ap = ease.out1((p - 0.4) / 0.6)
  const svg = h('svg', { class: 'fk-abs', width: CANVAS.w, height: CANVAS.h, viewBox: `0 0 ${CANVAS.w} ${CANVAS.h}`, style: { left: '0', top: '0', overflow: 'visible' }, 'aria-hidden': 'true' },
    h('path', { d, fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 - ap }),
    ap > 0.95 ? h('path', { d: head(1) + head(-1), fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: (ap - 0.95) / 0.05 }) : null)
  const label = h('div', { class: 'fk-abs fk-note', text, style: { left: px(tx), top: px(ty), color, clipPath: `inset(-20% ${(1 - wp) * 100}% -20% -5%)` } })
  return h('div', { class: 'fk-abs', style: { left: '0', top: '0', width: px(CANVAS.w), height: px(CANVAS.h) } }, svg, label)
}

/**
 * "Pause and guess": a sunken card with the predict prompt and its options (the site overlays the real
 * PredictPrompt here). `p` 0..1 over its entrance (rise 12 px + fade).
 * @param opts {box: {x,y,w}} placement (default: lower part of the scene panel)
 */
export function predictCard(prompt, options = [], opts = {}) {
  const a = ease.out3(opts.p === undefined ? 1 : opts.p)
  const b = opts.box || { x: LAYOUT.panel.x + 48, y: LAYOUT.panel.y + LAYOUT.panel.h - 300, w: LAYOUT.panel.w - 96 }
  return h('div', { class: 'fk-abs fk-predict', role: 'group', 'aria-label': 'Pause and guess', style: { left: px(b.x), top: px(b.y), width: px(b.w), opacity: a, transform: `translateY(${(1 - a) * 12}px)` } },
    h('p', { class: 'fk-eyebrow', text: 'Pause and guess' }),
    h('p', { class: 'q', text: prompt }),
    h('div', { class: 'opts' }, options.map((o, i) => h('span', { class: 'opt', text: `${String.fromCharCode(65 + i)}  ${o}` }))))
}

const COST_W = { 'O(1)': 0.06, 'O(log n)': 0.18, 'O(k)': 0.3, 'O(n)': 0.42, 'O(n log n)': 0.6, 'O(n·k)': 0.8, 'O(n*k)': 0.8, 'O(n^2)': 0.95, 'O(n²)': 0.95 }
/**
 * Cost bar: two thin bars (time, space) that grow to their class's relative width, labelled with the Big-O in mono.
 * Width is a cue only; the label carries the meaning. `p` 0..1 over the bars' growth.
 */
export function costBar(time, space, opts = {}) {
  const p = ease.out3(opts.p === undefined ? 1 : opts.p)
  const row = (label, o) => h('div', { class: 'r' },
    h('span', { text: label }),
    h('span', { class: 'bar' }, h('i', { style: { width: `${(COST_W[o] ?? 0.5) * 100 * p}%` } })),
    h('span', { class: 'o', text: o }))
  const b = opts.box || { x: LAYOUT.panel.x + 64, y: LAYOUT.panel.y + LAYOUT.panel.h - 200, w: LAYOUT.panel.w - 128 }
  return h('div', { class: 'fk-abs fk-cost', style: { left: px(b.x), top: px(b.y), width: px(b.w) } },
    time ? row('Time', time) : null, space ? row('Space', space) : null)
}

/**
 * Full-width page (hook, metaphor, recognise, recap): eyebrow, heading (or a Fraunces hero line) and lines that
 * appear one by one. `lineT[i]` is each line's own progress (0..1); missing = shown.
 * @param pg {eyebrow?, title, hero?: boolean, lines?: Array<string | {text, hand?: boolean}>}
 */
export function page(pg, opts = {}) {
  const p = opts.p === undefined ? 1 : opts.p
  const a = ease.out3(p)
  const lineT = opts.lineT || []
  const col = h('div', { class: 'fk-abs fk-page', style: { ...box(LAYOUT.page), display: 'flex', flexDirection: 'column', justifyContent: 'center' } })
  if (pg.eyebrow) col.append(h('p', { class: 'fk-eyebrow', text: pg.eyebrow, style: { opacity: a } }))
  if (pg.title) col.append(h('h1', { class: pg.hero ? 'hero' : undefined, text: pg.title, style: { opacity: a, transform: `translateY(${(1 - a) * 12}px)` } }))
  ;(pg.lines || []).forEach((ln, i) => {
    const l = typeof ln === 'string' ? { text: ln } : ln
    const q = ease.out3(lineT[i] === undefined ? 1 : lineT[i])
    col.append(h('p', { class: l.hand ? 'hand' : undefined, text: l.text, style: { opacity: q, transform: `translateY(${(1 - q) * 12}px)` } }))
  })
  return col
}

/** End card: "Your turn." + "Step through it, then try your own input." + a small "DSA Karle" wordmark bottom-right. */
export function endCard(p = 1) {
  const a = ease.out3(p / 0.3)
  return h('div', { class: 'fk-abs', style: { inset: '0' } },
    h('div', { class: 'fk-abs', style: { left: px(SAFE.l), right: px(SAFE.r), top: '0', bottom: px(SAFE.captionBand), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 12}px)` } },
      h('h1', { text: 'Your turn.', style: { font: `600 ${TYPE.endTitle}px/1.1 var(--font-sans)`, letterSpacing: '-0.015em', color: 'var(--coral-ink)', margin: '0 0 24px' } }),
      h('p', { text: 'Step through it, then try your own input.', style: { font: `500 ${TYPE.endLine}px/1.3 var(--font-sans)`, color: 'var(--ink-2)', margin: '0' } })),
    h('div', { class: 'fk-abs', text: 'DSA Karle', style: { right: px(SAFE.r), bottom: px(SAFE.b), font: `600 ${TYPE.wordmark}px/1 var(--font-sans)`, letterSpacing: '-0.01em', color: 'var(--ink-3)', opacity: a } }))
}

/** Header row over the stage: lesson eyebrow on the left, chapter title on the right (eyebrow style). */
export function header(eyebrow, chapter) {
  const b = LAYOUT.header
  return h('div', { class: 'fk-abs', style: { ...box(b), display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' } },
    h('p', { class: 'fk-eyebrow', text: eyebrow || '' }),
    h('p', { class: 'fk-eyebrow', text: chapter || '', style: { color: 'var(--ink-2)' } }))
}
