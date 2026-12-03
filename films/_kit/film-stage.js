// film-stage.js: draws a tracer Scene into an <svg>, and tweens frame A -> frame B by element identity.
//
// Plain browser ESM. The only dependency is ./stage-geom.js (the site's own layout, sketch and semantics
// code, bundled by .claude/skills/dsakarle-films/scripts/bundle-stage.mjs). Every x / y comes from
// G.layoutScene; every colour comes from the semantics visuals (CSS vars), so the theme swap is only
// data-theme on <html>. Each draw is a pure function of (sceneA, sceneB, p): no Math.random, Date,
// timers, rAF or DOM measurement. The SVG content is rebuilt as a string on every call.
//
//   import { createStage } from './film-stage.js'
//   const stage = createStage(svgEl, { scale: 2, density: 'comfortable' })
//   stage.draw(frameA.scene, frameB.scene, p)   // p in [0, 1]; the caller maps time -> p
//   stage.size(scene)          -> { w, h }       // svg px (layout x scale)
//   stage.target(scene, 'cell:3') -> { x, y, w, h } | null   // svg px, top-left + size
//
// Mirrors components/stage/scenes/*.tsx, kinds/*.tsx and components/stage/primitives/*.tsx.
import * as G from './stage-geom.js'

export const SCENE_KINDS = ['array', 'linked-list', 'hash-map', 'stack', 'tree', 'graph', 'grid', 'call-tree', 'composite']

const S = G.SURFACE
const MONO = G.FONT_MONO
const SANS = G.FONT_SANS
const HAND = G.FONT_HAND
const MV = G.MARK_VISUAL
const RW = G.RING_WIDTH

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

const clamp01 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t)
const lerp = (a, b, t) => a + (b - a) * t
/** GSAP power3.out (quartic out). */
const power3out = (t) => 1 - Math.pow(1 - clamp01(t), 4)
/** GSAP power1.out (quadratic out). */
const power1out = (t) => 1 - Math.pow(1 - clamp01(t), 2)

function num(v) {
  const r = Math.round(v * 100) / 100
  return String(r === 0 ? 0 : r)
}
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
function mix(a, b, t) {
  if (a === b || t >= 1) return b
  if (t <= 0) return a
  return `color-mix(in srgb, ${b} ${num(t * 100)}%, ${a})`
}
const st = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}:${v}`)
    .join(';')

/** Call-tree's own seed (components/stage/scenes/kinds/call-tree.tsx), not hashSeed. */
function callSeed(id) {
  let h = 7
  for (let i = 0; i < id.length; i++) h = (Math.imul(h, 31) + id.charCodeAt(i)) % 997
  return h + 1
}

// ---------------------------------------------------------------------------
// Render context: collects text sizes (for the 32 px audit) and holds the id prefix.
// ---------------------------------------------------------------------------

let STAGE_COUNT = 0

/** <text> with the site's attributes. `meta` marks exempt text (index labels) for the size audit. */
function T(ctx, x, y, str, fs, o = {}) {
  if (ctx.texts) ctx.texts.push({ text: String(str), px: fs * ctx.k, exempt: !!o.exempt, what: o.what || '' })
  const a = [`x="${num(x)}"`, `y="${num(y)}"`]
  if (o.anchor) a.push(`text-anchor="${o.anchor}"`)
  if (o.central) a.push('dominant-baseline="central"')
  a.push(`font-size="${num(fs)}"`)
  if (o.weight) a.push(`font-weight="${o.weight}"`)
  if (o.sw) a.push(`stroke-width="${o.sw}" stroke-linejoin="round"`)
  if (o.transform) a.push(`transform="${o.transform}"`)
  const style = st({ fill: o.fill, stroke: o.stroke, 'paint-order': o.stroke ? 'stroke' : undefined, 'font-family': o.font || MONO, 'letter-spacing': o.ls })
  return `<text ${a.join(' ')} style="${esc(style)}">${o.raw ? str : esc(str)}</text>`
}

function pathEl(d, o = {}) {
  const a = [`d="${d}"`]
  a.push(`fill="${o.fill || 'none'}"`)
  if (o.sw !== undefined) a.push(`stroke-width="${num(o.sw)}"`)
  if (o.cap) a.push(`stroke-linecap="${o.cap}"`)
  if (o.join) a.push(`stroke-linejoin="${o.join}"`)
  let dash = o.dash
  if (o.reveal !== undefined && o.reveal < 1 && !dash) {
    a.push('pathLength="1"')
    dash = '1 1'
    a.push(`stroke-dashoffset="${num(1 - o.reveal)}"`)
  }
  if (dash) a.push(`stroke-dasharray="${dash}"`)
  if (o.marker && !(o.reveal !== undefined && o.reveal < 0.92)) a.push(`marker-end="${o.marker}"`)
  if (o.opacity !== undefined && o.opacity < 1) a.push(`opacity="${num(o.opacity)}"`)
  const style = st({ fill: o.fillStyle, stroke: o.stroke })
  if (style) a.push(`style="${esc(style)}"`)
  return `<path ${a.join(' ')}/>`
}

function rectEl(x, y, w, h, rx, o = {}) {
  const a = [`x="${num(x)}"`, `y="${num(y)}"`, `width="${num(Math.max(0, w))}"`, `height="${num(Math.max(0, h))}"`]
  if (rx) a.push(`rx="${num(rx)}"`)
  if (o.fillAttr) a.push(`fill="${o.fillAttr}"`)
  if (o.sw !== undefined) a.push(`stroke-width="${num(o.sw)}"`)
  if (o.dash) a.push(`stroke-dasharray="${o.dash}"`)
  if (o.opacity !== undefined && o.opacity < 1) a.push(`opacity="${num(o.opacity)}"`)
  const style = st({ fill: o.fill, stroke: o.stroke, opacity: o.styleOpacity })
  if (style) a.push(`style="${esc(style)}"`)
  return `<rect ${a.join(' ')}/>`
}

function circleEl(cx, cy, r, o = {}) {
  const a = [`cx="${num(cx)}"`, `cy="${num(cy)}"`, `r="${num(r)}"`]
  if (o.fillAttr) a.push(`fill="${o.fillAttr}"`)
  if (o.sw !== undefined) a.push(`stroke-width="${num(o.sw)}"`)
  if (o.dash) a.push(`stroke-dasharray="${o.dash}"`)
  const style = st({ fill: o.fill, stroke: o.stroke })
  if (style) a.push(`style="${esc(style)}"`)
  return `<circle ${a.join(' ')}/>`
}

const op = (o, inner) => (inner === '' || o <= 0.001 ? '' : o >= 0.999 ? inner : `<g opacity="${num(o)}">${inner}</g>`)

/**
 * Cross-fades one string field: draws fn(old) fading out and fn(new) fading in.
 * `r` is the render state: { s, s0, k } (s0 = frame A's strings, k = fast progress).
 */
function xf(r, key, fn) {
  const v = r.s[key]
  const v0 = r.s0 ? r.s0[key] : v
  if (v0 === v || r.k >= 1) return fn(v)
  if (r.k <= 0) return fn(v0)
  return op(1 - r.k, fn(v0)) + op(r.k, fn(v))
}

// ---------------------------------------------------------------------------
// Items. Every primitive becomes one item:
//   { key, owner, layer, t, x, y, n: {positions/sizes, tweened with power3.out},
//     f: {opacities/presences, tweened fast}, c: {colours, colour-mixed fast}, s: {strings / structure} }
// Items with the same key in A and B are the same element.
// ---------------------------------------------------------------------------

function item(t, key, owner, layer, x, y, n = {}, f = {}, c = {}, s = {}, extra = {}) {
  return { t, key, owner, layer, x, y, n, f: { o: 1, ...f }, c, s, ...extra }
}

// --- ShapeFrame (Cell / Node / Bucket body) ---------------------------------

/**
 * Mirrors primitives/ShapeFrame.tsx. `shape` is {kind:'rect', w, h, rx} (origin top-left) or
 * {kind:'circle', r} (origin centre). The frame's own kids are described by `kid` (see renderKids).
 */
function frameItem(key, owner, layer, x, y, o) {
  const marks = o.marks || []
  const look = G.resolveShapeLook(marks, { fill: o.baseFill, stroke: o.baseStroke })
  const sh = o.shape
  const n = sh.kind === 'rect' ? { w: sh.w, h: sh.h, rx: sh.rx } : { r: sh.r }
  if (o.nx) Object.assign(n, o.nx)
  const empty = !!o.empty
  const f = {
    go: o.ghost ? 0.45 : look.opacity, // ShapeFrame group opacity
    sw: empty ? 1.5 : look.strokeWidth,
    hatch: look.hatch ? 1 : 0,
    ring: look.ring ? 1 : 0,
    dashed: look.dashed ? 1 : 0,
    strike: look.strike ? 1 : 0,
    zig: look.error ? 1 : 0,
    found: look.found ? 1 : 0,
    error: look.error ? 1 : 0,
    flash: 0,
  }
  const c = { fill: empty ? 'transparent' : look.fill, stroke: empty ? S.ruleStrong : look.stroke }
  const s = {
    shape: sh.kind,
    seed: o.seed ?? 1,
    rough: o.roughness ?? 0.6,
    empty: empty ? 1 : 0,
    flash: look.flash ? 1 : 0,
    ck: String(o.changeKey ?? ''),
    kid: o.kid || '',
    ...(o.s || {}),
  }
  return item('frame', key, owner, layer, x, y, n, f, c, s, { center: !!o.center })
}

function renderFrame(r, ctx) {
  const { n, f, c, s } = r
  const rect = s.shape === 'rect'
  const b = rect ? { x: 0, y: 0, w: n.w, h: n.h } : { x: -n.r, y: -n.r, w: n.r * 2, h: n.r * 2 }
  const plain = (grow, o) =>
    rect ? rectEl(-grow, -grow, n.w + grow * 2, n.h + grow * 2, n.rx + grow, o) : circleEl(0, 0, n.r + grow, o)
  const outline = rect
    ? G.sketchRect(0, 0, n.w, n.h, { seed: s.seed, roughness: s.rough, radius: n.rx })
    : G.sketchCircle(0, 0, n.r, { seed: s.seed, roughness: s.rough })
  let g = pathEl(outline, {
    sw: f.sw,
    dash: s.empty ? '2 5' : undefined,
    cap: 'round',
    join: 'round',
    fill: 'none',
    fillStyle: c.fill,
    stroke: c.stroke,
  })
  if (f.hatch > 0) g += op(f.hatch, plain(0, { fillAttr: `url(#${ctx.pfx}-hatch)` }))
  if (f.flash > 0) g += op(f.flash, plain(0, { fill: MV.changed.fill }))
  g += renderKids(r, ctx, b)
  if (f.zig > 0)
    g += op(f.zig, pathEl(G.zigzag(b.x + 6, b.y + b.h - 7, b.w - 12), { sw: 1.5, cap: 'round', join: 'round', stroke: MV.error.stroke }))
  if (f.dashed > 0)
    g += op(f.dashed, plain(f.ring > 0.5 ? 1 : 2, { fillAttr: 'none', sw: RW, dash: G.COMPARE_DASH, stroke: MV.compare.stroke }))
  if (f.ring > 0) g += op(f.ring, plain(f.dashed > 0.5 ? 4 : 3, { fillAttr: 'none', sw: RW, stroke: MV.focus.stroke }))
  if (f.strike > 0)
    g += op(
      f.strike,
      pathEl(G.sketchLine(b.x + 5, b.y + b.h / 2, b.x + b.w - 5, b.y + b.h / 2, { seed: s.seed + 11 }), {
        sw: 2,
        cap: 'round',
        stroke: MV.discarded.stroke,
      }),
    )
  const badgeCx = rect ? b.w - 2 : b.w / 2 - 4 + b.x
  const badgeCy = rect ? 2 : b.y + 4
  const badge = (glyph, cx, role) =>
    circleEl(cx, badgeCy, 8, { fill: MV[role].stroke }) +
    T(ctx, cx, badgeCy + 0.5, glyph, 11, { anchor: 'middle', central: true, weight: 700, fill: S.raised, exempt: true, what: 'badge glyph' })
  if (f.found > 0) g += op(f.found, badge('✓', f.error > 0.5 ? badgeCx - 18 : badgeCx, 'found'))
  if (f.error > 0) g += op(f.error, badge('✕', badgeCx, 'error'))
  let out = op(f.go, g)
  out += renderOutside(r, ctx, b)
  return r.center && rect ? `<g transform="translate(${num(-n.w / 2)} ${num(-n.h / 2)})">${out}</g>` + renderOutsideCentred(r, ctx) : out
}

/** Text drawn inside the ShapeFrame group (affected by its opacity). */
function renderKids(r, ctx, b) {
  const { n, s } = r
  switch (s.kid) {
    case 'cell': {
      // primitives/Cell.tsx
      return xf(r, 'text', (text) => {
        if (text === null || text === undefined || text === '\u0000') return ''
        const base = n.fs0 ?? Math.min(20, n.h * 0.4)
        const fit = (n.w - 8) / Math.max(1, String(text).length * 0.62)
        const size = Math.max(9, Math.min(base, fit))
        return T(ctx, n.w / 2, n.h / 2 + 0.5, text, size, { anchor: 'middle', central: true, weight: 600, fill: S.ink, what: 'cell value' })
      })
    }
    case 'node': {
      // primitives/Node.tsx
      return xf(r, 'text', (text) => {
        const halfW = s.shape === 'circle' ? n.r : n.w / 2
        const halfH = s.shape === 'circle' ? n.r : n.h / 2
        const base = n.fs0 ?? Math.min(18, halfH * 0.85)
        const fit = (halfW * 2 - 10) / Math.max(1, String(text).length * 0.62)
        const size = Math.max(9, Math.min(base, fit))
        const x = s.shape === 'circle' ? 0 : n.w / 2
        const y = (s.shape === 'circle' ? 0 : n.h / 2) + 0.5
        return T(ctx, x, y, text, size, { anchor: 'middle', central: true, weight: 600, fill: S.ink, what: 'node value' })
      })
    }
    case 'null':
      return T(ctx, n.w / 2, n.h / 2 + 0.5, 'null', 12, { anchor: 'middle', central: true, fill: S.ink3, what: 'null terminator' })
    case 'wall':
      return T(ctx, n.w / 2, n.h / 2 + 0.5, '#', Math.min(18, n.h * 0.38), { anchor: 'middle', central: true, weight: 700, fill: S.paper, what: 'grid wall' })
    case 'chip': {
      // kinds/call-tree.tsx CallChip
      const pruned = s.status === 'pruned'
      const pending = s.status === 'pending'
      const hasSecond = s.result !== '' || pruned
      let g = xf(r, 'label', (label) =>
        T(ctx, n.w / 2, hasSecond ? n.h * 0.36 : n.h / 2 + 0.5, label, n.font, {
          anchor: 'middle',
          central: true,
          weight: 600,
          fill: pending ? S.ink3 : S.ink,
          what: 'call label',
        }),
      )
      g += xf(r, 'result', (res) => {
        if (!res) return ''
        const tone = res.startsWith('✓') ? 'ok' : res.startsWith('✕') || res.startsWith('✗') ? 'bad' : 'plain'
        const fill = tone === 'ok' ? MV.found.text : tone === 'bad' ? MV.error.text : S.ink2
        return T(ctx, n.w / 2, n.h * 0.72, res, n.rfont, { anchor: 'middle', central: true, weight: 600, fill, what: 'call result' })
      })
      if (pruned) g += T(ctx, n.w / 2, n.h * 0.72, 'pruned', n.rfont, { anchor: 'middle', central: true, fill: S.ink3, what: 'call pruned' })
      return g
    }
    case 'sbox':
      return xf(r, 'label', (label) =>
        T(ctx, n.w / 2, n.h / 2 + 0.5, label, n.font, {
          anchor: 'middle',
          central: true,
          weight: s.top ? 700 : 500,
          fill: S.ink,
          what: 'call-stack entry',
        }),
      )
    default:
      return ''
  }
}

/** Text drawn beside the ShapeFrame group (not faded with it): index labels, bucket numbers, call badges. */
function renderOutside(r, ctx) {
  const { n, s } = r
  if (s.kid === 'cell' && s.index !== '')
    return T(ctx, n.w / 2, n.h + 16, s.index, 11, { anchor: 'middle', fill: S.ink3, exempt: true, what: 'index label' })
  if (s.kid === 'bucket')
    return T(ctx, -10, n.h / 2 + 0.5, s.index, 12, { anchor: 'end', central: true, weight: 600, fill: S.ink3, exempt: true, what: 'bucket index' })
  if (s.kid === 'chip' && s.status === 'pruned')
    return (
      circleEl(n.w - 2, 2, 8, { fill: MV.error.stroke }) +
      T(ctx, n.w - 2, 2.5, '✕', 11, { anchor: 'middle', central: true, weight: 700, fill: S.raised, exempt: true, what: 'badge glyph' })
    )
  return ''
}

/** Node id label (list nodes): relative to the node centre. */
function renderOutsideCentred(r, ctx) {
  const { n, s } = r
  if (s.kid === 'node' && s.id) return T(ctx, 0, n.h / 2 + 16, s.id, 11, { anchor: 'middle', fill: S.ink3, exempt: true, what: 'node id' })
  return ''
}

// --- Other primitives -------------------------------------------------------

/** primitives/Arrow.tsx: sketched shaft, open head from the role marker. n: x1 y1 x2 y2 curve sw. */
function arrowItem(key, owner, layer, from, to, o = {}) {
  const role = o.role || 'neutral'
  return item(
    'arrow',
    key,
    owner,
    layer,
    0,
    0,
    { x1: from.x, y1: from.y, x2: to.x, y2: to.y, curve: o.curve || 0, sw: o.sw ?? 1.8 },
    {},
    { stroke: G.arrowVisual(role).stroke },
    { role, seed: o.seed ?? 5, dashed: o.dashed ? 1 : 0, head: o.head === false ? 0 : 1 },
    { draw: true },
  )
}

function renderArrow(r, ctx) {
  const { n, c, s } = r
  const d = G.sketchArrow({ x: n.x1, y: n.y1 }, { x: n.x2, y: n.y2 }, { seed: s.seed, curve: n.curve })
  const role = r.s0 && r.s0.role !== s.role && r.k < 0.5 ? r.s0.role : s.role
  return pathEl(d, {
    sw: n.sw,
    cap: 'round',
    dash: s.dashed ? '5 4' : undefined,
    marker: s.head ? `url(#${ctx.pfx}-arrow-${role})` : undefined,
    stroke: c.stroke,
    reveal: r.reveal,
  })
}

/** primitives/PointerTag.tsx. Item origin = the tag's translate (x, ty). */
function tagItem(key, layer, t, withRing) {
  const below = t.role === 'ptrA'
  const ty = below ? t.y + 22 + t.offset : t.y - 8 - t.offset
  const n = {}
  if (withRing && t.cellW !== undefined) Object.assign(n, { cw: t.cellW, ch: t.cellH })
  return item('tag', key, key, layer, t.x, ty, n, {}, {}, { name: t.name, role: t.role, ring: withRing && t.cellW !== undefined ? 1 : 0 }, { xfade: true })
}

function renderTag(r, ctx) {
  const { n, s } = r
  const vis = G.POINTER_VISUAL[s.role]
  const TRI = 8
  if (s.role === 'ptrA')
    return (
      `<polygon points="0,0 ${-TRI * 0.75},${TRI} ${TRI * 0.75},${TRI}" style="fill:${esc(vis.fill)}"/>` +
      T(ctx, 0, TRI + 13, s.name, 12, { anchor: 'middle', weight: 600, fill: vis.text, what: 'pointer tag' })
    )
  if (s.role === 'ptrB')
    return (
      `<polygon points="0,0 ${-TRI * 0.75},${-TRI} ${TRI * 0.75},${-TRI}" style="fill:${esc(vis.fill)}"/>` +
      T(ctx, 0, -TRI - 5, s.name, 12, { anchor: 'middle', weight: 600, fill: vis.text, what: 'pointer tag' })
    )
  const pillW = Math.max(28, s.name.length * 7.4 + 14)
  let g = ''
  if (s.ring) g += rectEl(-n.cw / 2 - 3, 8 - 3, n.cw + 6, n.ch + 6, 9, { fillAttr: 'none', sw: RW, stroke: vis.stroke })
  g += rectEl(-pillW / 2, -20, pillW, 18, 9, { sw: RW, fill: vis.fill, stroke: vis.stroke })
  g += T(ctx, 0, -11, s.name, 12, { anchor: 'middle', central: true, weight: 600, fill: vis.text, what: 'pointer tag' })
  return g
}

/** A plain text item. s.text is cross-faded; the rest of the look is in s.look (fixed per key). */
function textItem(key, layer, x, y, text, fs, look = {}) {
  return item('text', key, key, layer, x, y, { fs }, {}, {}, { text: String(text), ...look })
}
function renderText(r, ctx) {
  const { n, s } = r
  return xf(r, 'text', (text) =>
    T(ctx, 0, 0, text, n.fs, {
      anchor: s.anchor,
      central: !!s.central,
      weight: s.weight,
      fill: s.fill,
      font: s.font,
      ls: s.ls,
      transform: s.rotate ? `rotate(${s.rotate})` : undefined,
      exempt: !!s.exempt,
      what: s.what,
    }),
  )
}

/** A sketched line (tree edges, leaders, call connectors, stack walls). n: x1 y1 x2 y2 sw. */
function lineItem(key, owner, layer, x1, y1, x2, y2, o = {}) {
  return item(
    'line',
    key,
    owner,
    layer,
    0,
    0,
    { x1, y1, x2, y2, sw: o.sw ?? 1.8 },
    {},
    { stroke: o.stroke },
    { seed: o.seed ?? 1, rough: o.rough ?? 1, dash: o.dash || '' },
    { draw: o.draw !== false },
  )
}
function renderLine(r) {
  const { n, c, s } = r
  const d = G.sketchLine(n.x1, n.y1, n.x2, n.y2, { seed: s.seed, roughness: s.rough })
  return pathEl(d, { sw: n.sw, cap: 'round', dash: s.dash || undefined, stroke: c.stroke, reveal: r.reveal })
}

const RENDER = {
  frame: renderFrame,
  arrow: renderArrow,
  tag: renderTag,
  text: renderText,
  line: renderLine,
  paper(r, ctx) {
    const { n } = r
    return rectEl(0, 0, n.w, n.h, 10, { fill: S.raised }) + rectEl(0, 0, n.w, n.h, 10, { fillAttr: `url(#${ctx.pfx}-grid)` })
  },
  window(r) {
    // primitives/RangeBracket.tsx (side below, depth 8, seed 3, washPad 4)
    const { n } = r
    const lo = Math.min(n.x1, n.x2)
    const hi = Math.max(n.x1, n.x2)
    const wash = rectEl(lo - 4, n.washY, hi - lo + 8, n.washH, 10, { fill: G.WINDOW_VISUAL.wash })
    const d = G.sketchBracket(lo, hi, n.y, { seed: 3, depth: 8, side: 'below' })
    return (
      op(r.reveal === undefined ? 1 : r.reveal, wash) +
      pathEl(d, { sw: G.WINDOW_VISUAL.cue.strokeWidth, cap: 'round', join: 'round', stroke: G.WINDOW_VISUAL.stroke, reveal: r.reveal })
    )
  },
  note(r, ctx) {
    // primitives/Annotation.tsx
    const { n, s } = r
    const lines = s.text.split('\n')
    const fs = n.fs
    const widest = Math.max(...lines.map((l) => l.length))
    const textW = widest * fs * 0.42
    const textH = lines.length * fs * 1.05
    const x = n.x0
    const y = n.y0
    const cx = s.align === 'start' ? x + textW / 2 : s.align === 'end' ? x - textW / 2 : x
    if (ctx.texts) ctx.texts.push({ text: s.text, px: fs * ctx.k, exempt: false, what: 'note' })
    let g = `<text x="${num(x)}" y="${num(y)}" text-anchor="${s.align}" font-size="${num(fs)}" font-weight="500" style="${esc(st({ fill: S.ink2, 'font-family': HAND }))}">`
    lines.forEach((line, i) => {
      g += `<tspan x="${num(x)}" dy="${i === 0 ? 0 : num(fs * 1.05)}">${esc(line)}</tspan>`
    })
    g += '</text>'
    if (s.tip) {
      const target = { x: n.tx, y: n.ty }
      const below = target.y > y
      const start = {
        x: Math.abs(target.x - cx) < textW / 2 ? target.x : cx + Math.sign(target.x - cx) * (textW / 2 + 4),
        y: below ? y + textH - fs * 0.55 + 4 : y - fs * 0.85 - 4,
      }
      g += pathEl(G.sketchArrow(start, target, { seed: 7, curve: 0.18 }), {
        sw: 1.4,
        cap: 'round',
        marker: `url(#${ctx.pfx}-arrow-neutral)`,
        stroke: S.ink3,
      })
    }
    return g
  },
  tedge(r, ctx) {
    // kinds/tree.tsx TreeEdge
    const { n, c, s } = r
    const d = G.sketchLine(n.x1, n.y1, n.x2, n.y2, { seed: s.seed, roughness: 0.6 })
    let g = pathEl(d, { sw: n.sw, cap: 'round', stroke: c.stroke, reveal: r.reveal })
    if (s.label !== '')
      g += op(
        r.reveal === undefined ? 1 : r.reveal,
        T(ctx, n.lx, n.ly, s.label, 13, { anchor: 'middle', central: true, weight: 600, sw: 3, fill: c.text, stroke: S.paper, what: 'trie edge label' }),
      )
    return g
  },
  sketchCircle(r) {
    const { n, c, s } = r
    return pathEl(G.sketchCircle(0, 0, n.r, { seed: s.seed, roughness: 0.6 }), { sw: n.sw, cap: 'round', stroke: c.stroke })
  },
  ring(r) {
    const { n, c } = r
    return circleEl(0, 0, n.r, { fillAttr: 'none', sw: RW, stroke: c.stroke })
  },
  rring(r) {
    const { n } = r
    return rectEl(-3, -3, n.w + 6, n.h + 6, 9, { fillAttr: 'none', sw: RW, stroke: G.pointerVisual('focus').stroke })
  },
  chipLabel(r, ctx) {
    // graph WeightChip / Badge: pill + mono text, origin = centre
    const { n, c, s } = r
    return (
      rectEl(-n.w / 2, -n.h / 2, n.w, n.h, n.h / 2, { sw: 1.2, fill: c.fill, stroke: c.stroke }) +
      xf(r, 'text', (text) => T(ctx, 0, 0.5, text, 11, { anchor: 'middle', central: true, weight: 600, fill: c.text, what: s.what }))
    )
  },
  container(r) {
    // kinds/stack.tsx Container
    const { n } = r
    const { left, right, top, floor } = n
    const line = (d) => pathEl(d, { sw: 2.5, cap: 'round', stroke: S.ink3 })
    return (
      rectEl(left, top, right - left, floor - top, 0, { fill: S.sunken, styleOpacity: 0.55 }) +
      line(G.sketchLine(left, top, left, floor, { seed: 3 })) +
      line(G.sketchLine(right, top, right, floor, { seed: 9 })) +
      line(G.sketchLine(left - 1, floor, right + 1, floor, { seed: 5 }))
    )
  },
  topTag(r, ctx) {
    const vis = G.pointerVisual('ptrB')
    return (
      `<polygon points="0,0 9,-6 9,6" style="fill:${esc(vis.fill)}"/>` +
      T(ctx, 14, 0.5, 'top', 12, { central: true, weight: 600, fill: vis.text, what: 'stack top tag' })
    )
  },
  flag(r, ctx) {
    // kinds/grid.tsx Flag
    const { n, s } = r
    const vis = G.pointerVisual(s.role)
    const up = s.side === 'below'
    const tri = up ? '-3.5,2.5 3.5,2.5 0,-3' : '-3.5,-2.5 3.5,-2.5 0,3'
    return (
      rectEl(-n.w / 2, -n.h / 2, n.w, n.h, n.h / 2, { sw: 1.5, fill: S.raised, stroke: vis.stroke }) +
      `<g transform="translate(${num(-n.w / 2 + 10)} 0.5)"><polygon points="${tri}" style="fill:${esc(vis.stroke)}"/></g>` +
      T(ctx, -n.w / 2 + 17, 0.5, s.name, 11, { central: true, weight: 600, fill: vis.text, what: 'grid pointer flag' })
    )
  },
  hashing(r, ctx) {
    // HashMapScene hashing line: "key  →  hash = h  →  h % m = b"
    const { n } = r
    return xf(r, 'sig', (sig) => {
      const [keyText, mid, bucketText] = sig.split('\u0001')
      if (ctx.texts) ctx.texts.push({ text: `${keyText}${mid}${bucketText}`, px: n.fs * ctx.k, exempt: false, what: 'hashing line' })
      return (
        `<text x="0" y="0" font-size="${num(n.fs)}" style="${esc(st({ fill: S.ink2, 'font-family': MONO }))}">` +
        `<tspan font-weight="600" style="${esc(st({ fill: S.ink }))}">${esc(keyText)}</tspan>` +
        `<tspan>${esc(mid)}</tspan>` +
        `<tspan font-weight="700" style="${esc(st({ fill: G.pointerVisual('focus').text }))}">${esc(bucketText)}</tspan></text>`
      )
    })
  },
}

// ---------------------------------------------------------------------------
// Per-kind builders: scene + layout -> items (local layout frame, before the note band shift)
// ---------------------------------------------------------------------------

function cellItem(key, layer, c, o = {}) {
  const hasValue = c.value !== null && c.value !== undefined
  return frameItem(key, key, layer, c.x, c.y, {
    shape: { kind: 'rect', w: c.w, h: c.h, rx: o.rx ?? 6 },
    marks: c.marks,
    empty: !hasValue,
    ghost: !!c.ghost,
    seed: o.seed,
    changeKey: o.changeKey ?? (hasValue ? String(c.value) : ''),
    baseFill: o.baseFill,
    baseStroke: o.baseStroke,
    kid: o.kid || 'cell',
    nx: o.fs !== undefined ? { fs0: o.fs } : undefined,
    s: { text: hasValue ? String(c.value) : '\u0000', index: o.index === undefined ? '' : String(o.index) },
  })
}

function nodeItem(key, layer, cx, cy, o) {
  const text = String(o.value)
  const shape = o.r !== undefined ? { kind: 'circle', r: o.r } : { kind: 'rect', w: o.w, h: o.h, rx: Math.min(o.h / 2, 16) }
  return frameItem(key, key, layer, cx, cy, {
    shape,
    marks: o.marks,
    seed: o.seed,
    changeKey: text,
    kid: 'node',
    center: o.r === undefined,
    nx: o.fs !== undefined ? { fs0: o.fs } : undefined,
    s: { text, id: o.id || '' },
  })
}

function buildArray(scene, L, density) {
  const items = []
  const w = L.window
  if (w) items.push(item('window', 'window', 'window', 1, 0, 0, { x1: w.x1, x2: w.x2, y: w.y, washY: w.washY, washH: w.washH }, {}, {}, {}, { draw: true }))
  if (L.label)
    items.push(
      textItem('label', 2, L.label.x, L.label.y, L.label.text, density === 'compact' ? 12 : 14, {
        anchor: 'end',
        central: 1,
        weight: 600,
        fill: S.ink2,
        what: 'array label',
      }),
    )
  for (const c of L.cells) items.push(cellItem(`cell-${c.index}`, 3, c, { seed: c.index + 1, index: c.index }))
  if (L.addressRow) {
    const a = L.addressRow
    items.push(textItem('addr-label', 4, a.labelX, a.y, 'addr', 10.5, { anchor: 'end', fill: S.ink3, exempt: 1, what: 'address' }))
    for (const c of L.cells)
      items.push(textItem(`addr-${c.index}`, 4, c.x + c.w / 2, a.y, c.address, 10.5, { anchor: 'middle', fill: S.ink3, exempt: 1, what: 'address' }))
  }
  for (const t of L.tags) items.push(tagItem(`ptr-${t.key}`, 5, t, true))
  return items
}

function buildList(scene, L) {
  const items = []
  for (const l of L.links) items.push(arrowItem(l.key, l.key, 1, l.from, l.to, { curve: l.curve, role: l.role, seed: l.seed }))
  const nb = L.nullBox
  if (nb)
    items.push(
      frameItem('null', 'null', 2, nb.cx, nb.cy, {
        shape: { kind: 'rect', w: nb.w, h: nb.h, rx: 8 },
        empty: true,
        seed: 97,
        kid: 'null',
        center: true,
      }),
    )
  for (const nd of L.nodes)
    items.push(nodeItem(`node-${nd.id}`, 3, nd.cx, nd.cy, { w: nd.w, h: nd.h, value: nd.value, id: nd.id, marks: nd.marks, seed: G.hashSeed(nd.id) + 1 }))
  for (const t of L.tags) items.push(tagItem(`ptr-${t.key}`, 4, t, true))
  return items
}

function buildHash(scene, L, density) {
  const items = []
  for (const b of L.buckets)
    items.push(
      frameItem(`bucket-${b.index}`, `bucket-${b.index}`, 1, b.x, b.y, {
        shape: { kind: 'rect', w: b.w, h: b.h, rx: 6 },
        marks: b.marks,
        seed: b.index + 1,
        baseFill: S.sunken,
        kid: 'bucket',
        s: { index: String(b.index) },
      }),
    )
  for (const c of L.chains) items.push(arrowItem(c.key, c.key, 2, c.from, c.to, { sw: 1.4, seed: G.hashSeed(c.key) }))
  for (const e of L.entries)
    items.push(nodeItem(e.key, 3, e.cx, e.cy, { w: e.w, h: e.h, value: e.label, marks: e.marks, fs: L.chipFont, seed: G.hashSeed(e.key) + 1 }))
  const hs = L.hashing
  if (hs) {
    const fs = density === 'compact' ? 13 : 15
    items.push(
      item('hashing', 'hashing', 'hashing', 4, hs.x, hs.y, { fs }, {}, {}, { sig: [hs.keyText, `  →  ${hs.hashText}  →  ${hs.modText} = `, hs.bucketText].join('\u0001') }),
    )
    items.push(arrowItem('hash-arrow', 'hashing', 4, hs.arrow.from, hs.arrow.to, { curve: hs.arrow.curve, role: 'focus', seed: 5 }))
  }
  return items
}

function treeEdgeLook(role) {
  if (role === 'neutral') return { stroke: G.arrowVisual('neutral').stroke, text: S.ink2, width: 1.8 }
  const vis = role === 'visited' ? G.markVisual('visited') : G.arrowVisual(role)
  return { stroke: vis.stroke, text: vis.text, width: 3 }
}

function buildTree(scene, L) {
  const items = []
  if (L.nodes.length === 0)
    items.push(textItem('empty', 0, L.width / 2, L.height / 2, 'empty tree', 13, { anchor: 'middle', central: 1, fill: S.ink3, what: 'empty tree' }))
  for (const e of L.edges) {
    const look = treeEdgeLook(e.role)
    items.push(
      item(
        'tedge',
        e.key,
        e.key,
        1,
        0,
        0,
        { x1: e.from.x, y1: e.from.y, x2: e.to.x, y2: e.to.y, sw: look.width, lx: e.labelAt.x, ly: e.labelAt.y },
        {},
        { stroke: look.stroke, text: look.text },
        { seed: e.seed, label: e.label === null ? '' : String(e.label) },
        { draw: true },
      ),
    )
  }
  for (const l of L.leaders) items.push(lineItem(l.key, l.key, 2, l.from.x, l.from.y, l.to.x, l.to.y, { sw: 1.8, stroke: S.ink3, seed: l.seed, rough: 0.6, dash: '5 4' }))
  for (const nd of L.nodes)
    items.push(nodeItem(`node-${nd.id}`, 3, nd.cx, nd.cy, { r: nd.r, value: nd.value, marks: nd.marks, seed: G.hashSeed(nd.id) + 1 }))
  for (const nd of L.nodes)
    if (nd.terminal)
      items.push(item('sketchCircle', `end-${nd.id}`, `node-${nd.id}`, 4, nd.cx, nd.cy, { r: nd.r + 5, sw: 1.6 }, {}, { stroke: S.ink2 }, { seed: G.hashSeed(nd.id) + 5 }))
  for (const g of L.rings) items.push(item('ring', g.key, g.key, 5, g.cx, g.cy, { r: g.r }, {}, { stroke: G.pointerVisual('focus').stroke }))
  for (const t of L.tags) items.push(tagItem(`ptr-${t.key}`, 6, t, false))
  return items
}

function buildGraph(scene, L) {
  const items = []
  for (const e of L.edges) {
    const discarded = e.tone === 'discarded'
    const width = e.tone === 'visited' ? 2.8 : e.role === 'neutral' ? 1.8 : 2.4
    const a = arrowItem(`edge-${e.key}`, `edge-${e.key}`, 1, e.p0, e.p1, {
      curve: e.curve,
      role: e.role,
      dashed: discarded,
      seed: e.seed,
      sw: width,
      head: e.directed,
    })
    a.f.o = discarded ? G.DISCARDED_OPACITY : 1
    items.push(a)
  }
  for (const e of L.edges) {
    if (!e.chip || e.weight === undefined) continue
    const vis = G.arrowVisual(e.role)
    const neutral = e.role === 'neutral'
    items.push(
      item(
        'chipLabel',
        `w-${e.key}`,
        `edge-${e.key}`,
        2,
        e.chip.cx,
        e.chip.cy,
        { w: e.chip.w, h: e.chip.h },
        { o: e.tone === 'discarded' ? G.DISCARDED_OPACITY : 1 },
        { fill: S.raised, stroke: neutral ? S.ruleStrong : vis.stroke, text: neutral ? S.ink2 : vis.text },
        { text: String(e.weight), what: 'edge weight' },
      ),
    )
  }
  for (const nd of L.nodes) items.push(nodeItem(`node-${nd.id}`, 3, nd.cx, nd.cy, { r: nd.r, value: nd.label, marks: nd.marks, seed: nd.seed }))
  for (const nd of L.nodes)
    if (nd.focusRing) items.push(item('ring', `ring-${nd.id}`, `ring-${nd.id}`, 4, nd.cx, nd.cy, { r: nd.r + 4 }, {}, { stroke: G.pointerVisual('focus').stroke }))
  for (const nd of L.nodes) {
    const b = nd.badge
    if (!b) continue
    items.push(
      item(
        'chipLabel',
        `badge-${nd.id}`,
        `badge-${nd.id}`,
        5,
        b.cx,
        b.cy,
        { w: b.w, h: b.h },
        {},
        { fill: S.sunken, stroke: S.ruleStrong, text: S.ink2 },
        { text: String(b.text), what: 'graph badge' },
      ),
    )
  }
  for (const t of L.tags) items.push(tagItem(`ptr-${t.key}`, 6, t, false))
  return items
}

function buildCallTree(scene, L) {
  const items = []
  const col = L.stack
  items.push(lineItem('divider', 'stackcol', 0, col.divider.x, col.divider.y1, col.divider.x, col.divider.y2, { sw: 1.4, stroke: S.ruleStrong, seed: 13, dash: '3 5', draw: false }))
  items.push(lineItem('floor', 'stackcol', 0, col.floor.x1, col.floor.y, col.floor.x2, col.floor.y, { sw: 2.2, stroke: S.ink3, seed: 17, draw: false }))
  items.push(textItem('stack-header', 0, col.header.x, col.header.y, col.header.text, 11, { anchor: 'middle', central: 1, weight: 600, fill: S.ink3, what: 'call-stack header' }))
  if (col.empty)
    items.push(
      textItem('stack-empty', 0, col.empty.x + col.empty.w / 2, col.empty.y + col.empty.h / 2, 'empty', 11, { anchor: 'middle', central: 1, fill: S.ink3, what: 'call-stack empty' }),
    )
  for (const e of L.edges) {
    const live = e.tone === 'live'
    const stroke = live ? G.pointerVisual('focus').stroke : e.tone === 'pending' || e.tone === 'pruned' ? S.ruleStrong : S.ink3
    const ln = lineItem(`edge-${e.key}`, `edge-${e.key}`, 1, e.from.x, e.from.y, e.to.x, e.to.y, {
      sw: live ? 3 : 1.6,
      stroke,
      seed: callSeed(e.key),
      dash: e.tone === 'pending' || e.tone === 'pruned' ? '4 4' : '',
    })
    ln.f.o = e.tone === 'pending' ? 0.7 : 1
    items.push(ln)
  }
  for (const c of L.chips) {
    const pending = c.status === 'pending'
    items.push(
      frameItem(`call-${c.id}`, `call-${c.id}`, 2, c.x, c.y, {
        shape: { kind: 'rect', w: c.w, h: c.h, rx: 11 },
        marks: c.marks,
        empty: pending,
        seed: callSeed(c.id),
        changeKey: c.result ?? c.status,
        baseFill: pending ? undefined : S.raised,
        kid: 'chip',
        nx: { font: L.font, rfont: L.resultFont },
        s: { label: c.label, result: c.result === null ? '' : c.result, status: c.status },
      }),
    )
  }
  for (const b of col.boxes)
    items.push(
      frameItem(`stk-${b.id}`, `stk-${b.id}`, 3, b.x, b.y, {
        shape: { kind: 'rect', w: b.w, h: b.h, rx: 7 },
        marks: b.top ? ['focus'] : [],
        seed: callSeed(`stk-${b.id}`),
        changeKey: b.id,
        kid: 'sbox',
        nx: { font: L.stackFont },
        s: { label: b.label, top: b.top ? 1 : 0 },
      }),
    )
  return items
}

function buildStack(scene, L, density) {
  const items = []
  const compact = density === 'compact'
  const fs = compact ? 12 : 14
  items.push(item('container', 'container', 'container', 0, 0, 0, { ...L.container }))
  for (const s of L.slabs) items.push(cellItem(`slab-${s.index}`, 1, s, { seed: s.index + 1, rx: 7, fs: compact ? 15 : 18 }))
  for (const s of L.slabs)
    if (!s.ghost)
      items.push(textItem(`idx-${s.index}`, 2, L.indexX, s.y + s.h / 2 + 0.5, s.index, 11, { anchor: 'end', central: 1, fill: S.ink3, exempt: 1, what: 'index label' }))
  if (L.emptyLabel) items.push(textItem('empty', 2, L.emptyLabel.x, L.emptyLabel.y, 'empty', 12, { anchor: 'middle', central: 1, fill: S.ink3, what: 'stack empty' }))
  items.push(textItem('footer', 2, L.footer.x, L.footer.y, L.footer.text, fs - 1, { anchor: 'middle', fill: S.ink3, what: 'stack footer' }))
  if (L.topTag) items.push(item('topTag', 'top', 'top', 3, L.topTag.x, L.topTag.y))
  const inc = L.incoming
  if (inc) {
    const k = `incoming-${inc.direction}-${inc.value}`
    items.push(arrowItem(`${k}-arrow`, k, 4, inc.from, inc.to, { role: 'focus', seed: inc.direction === 'push' ? 21 : 22 }))
    const cell = cellItem(`${k}-cell`, 4, { ...inc.slab, value: inc.value, marks: ['focus'] }, { seed: 31, rx: 7, fs: compact ? 15 : 18 })
    cell.owner = k
    items.push(cell)
    const cap = textItem(`${k}-cap`, 4, inc.caption.x, inc.caption.y, inc.caption.text, 11, { anchor: 'middle', weight: 600, fill: S.ink3, what: 'push/pop caption' })
    cap.owner = k
    items.push(cap)
  }
  return items
}

function buildGrid(scene, L, density) {
  const items = []
  const labelSize = density === 'compact' ? 10 : 11
  if (L.label)
    items.push(textItem('label', 0, L.label.x, L.label.y, L.label.text, 12, { anchor: 'middle', central: 1, weight: 600, fill: S.ink2, rotate: -90, what: 'grid label' }))
  for (const l of L.colLabels) items.push(textItem(l.key, 1, l.x, l.y, l.text, labelSize, { anchor: 'middle', fill: S.ink3, exempt: 1, what: 'column label' }))
  for (const l of L.rowLabels) items.push(textItem(l.key, 1, l.x, l.y, l.text, labelSize, { anchor: 'end', central: 1, fill: S.ink3, exempt: 1, what: 'row label' }))
  for (const c of L.cells) {
    if (c.wall)
      items.push(
        frameItem(`cell-${c.r}-${c.c}`, `cell-${c.r}-${c.c}`, 2, c.x, c.y, {
          shape: { kind: 'rect', w: c.w, h: c.h, rx: 6 },
          marks: c.marks,
          baseFill: S.ink3,
          baseStroke: S.ink2,
          seed: c.seed,
          changeKey: '#',
          kid: 'wall',
        }),
      )
    else items.push(cellItem(`cell-${c.r}-${c.c}`, 2, c, { seed: c.seed }))
  }
  for (const rg of L.rings) items.push(item('rring', rg.key, rg.key, 3, rg.x, rg.y, { w: rg.w, h: rg.h }))
  for (const a of L.arrows) items.push(arrowItem(`arrow-${a.key}`, `arrow-${a.key}`, 4, a.p0, a.p1, { curve: a.curve, role: 'compare', seed: a.seed, sw: 2 }))
  for (const f of L.flags) items.push(item('flag', `ptr-${f.key}`, `ptr-${f.key}`, 5, f.x, f.y, { w: f.w, h: f.h }, {}, {}, { name: f.name, role: f.role, side: f.side }, { xfade: true }))
  return items
}

const BUILD = {
  array: buildArray,
  'linked-list': buildList,
  'hash-map': buildHash,
  tree: buildTree,
  graph: buildGraph,
  'call-tree': buildCallTree,
  stack: buildStack,
  grid: buildGrid,
}

// ---------------------------------------------------------------------------
// Scene -> "picture": groups of items with their placement (composite = several groups)
// ---------------------------------------------------------------------------

const CAPTION_H = 18 // .t-caption line height
const CAPTION_GAP = 6 // figcaption margin-bottom

/** One leaf scene (SceneFrame): paper, the layout shifted by the note band, then notes. */
function leafPicture(scene, cfg) {
  const L = G.layoutScene(scene, cfg.density)
  const notes = [...(scene.annotations || []), ...(cfg.notes || [])]
  const plan = G.planNotes(scene, L, notes, cfg.density, { minTopRows: cfg.minNoteRows })
  const W = L.width
  const H = L.height + plan.top + plan.bottom
  const items = []
  if (cfg.paper) items.push(item('paper', 'paper', 'paper', -1, 0, 0, { w: W, h: H }))
  const content = (BUILD[scene.kind] || (() => []))(scene, L, cfg.density)
  for (const it of content) {
    it.y += plan.top // every item draws in local coords under translate(x, y)
    items.push(it)
  }
  for (const nt of plan.items)
    items.push(
      item(
        'note',
        nt.key,
        nt.key,
        90,
        0,
        0,
        { x0: nt.x, y0: nt.y, tx: nt.tip ? nt.tip.x : 0, ty: nt.tip ? nt.tip.y : 0, fs: plan.fontSize },
        {},
        {},
        { text: nt.text, align: nt.align, tip: nt.tip ? 1 : 0 },
        { xfade: true },
      ),
    )
  items.forEach((it, i) => (it.i = i))
  return { kind: scene.kind, w: W, h: H, items, layout: L, plan }
}

/**
 * Mirrors CompositeScene.tsx: parts in a column (stretched figures, svg centred, caption on the left)
 * or a wrapping row (flex 1 1 280px). `cfg.width` is the container width in layout px; by default the
 * natural width (column: the widest part; row: all parts side by side, no shrinking).
 */
function picture(scene, cfg) {
  if (scene.kind !== 'composite') {
    const p = leafPicture(scene, cfg)
    return { w: p.w, h: p.h, groups: [{ id: `0:${scene.kind}`, ox: 0, oy: 0, k: 1, pic: p }], top: [] }
  }
  const gap = cfg.density === 'compact' ? 12 : 20
  const parts = scene.parts.map((part) => leafPicture(part.scene, cfg))
  const groups = []
  const top = []
  const capH = (i) => (scene.parts[i].title ? CAPTION_H + CAPTION_GAP : 0)
  const caption = (i, x, y) => {
    const t = scene.parts[i].title
    if (!t) return
    top.push(textItem(`title-${i}`, 0, x, y + 13.75, t, 13, { fill: S.ink2, font: SANS, weight: 500, ls: '0.13px', what: 'part title' }))
  }
  let W
  let H = 0
  if (scene.layout === 'column') {
    W = cfg.width ?? Math.max(1, ...parts.map((p) => p.w))
    let y = 0
    parts.forEach((p, i) => {
      if (i > 0) y += gap
      caption(i, 0, y)
      y += capH(i)
      const k = Math.min(1, W / p.w)
      groups.push({ id: `${i}:${p.kind}`, ox: (W - p.w * k) / 2, oy: y, k, pic: p })
      y += p.h * k
    })
    H = y
  } else if (cfg.width === undefined) {
    let x = 0
    parts.forEach((p, i) => {
      if (i > 0) x += gap
      caption(i, x, 0)
      groups.push({ id: `${i}:${p.kind}`, ox: x, oy: capH(i), k: 1, pic: p })
      H = Math.max(H, capH(i) + p.h)
      x += p.w
    })
    W = x
  } else {
    W = cfg.width
    const PART_MIN = 280
    const perLine = Math.max(1, Math.floor((W + gap) / (PART_MIN + gap)))
    let y = 0
    for (let i = 0; i < parts.length; i += perLine) {
      const line = parts.slice(i, i + perLine)
      const partW = (W - gap * (line.length - 1)) / line.length
      let lineH = 0
      line.forEach((p, j) => {
        const idx = i + j
        const fx = j * (partW + gap)
        caption(idx, fx, y)
        const k = Math.min(1, partW / p.w)
        groups.push({ id: `${idx}:${p.kind}`, ox: fx + (partW - p.w * k) / 2, oy: y + capH(idx), k, pic: p })
        lineH = Math.max(lineH, capH(idx) + p.h * k)
      })
      y += lineH
      if (i + perLine < parts.length) y += gap
    }
    H = y
  }
  top.forEach((it, i) => (it.i = i))
  return { w: W, h: H, groups, top }
}

// ---------------------------------------------------------------------------
// Blending A -> B
// ---------------------------------------------------------------------------

/**
 * Blends two item lists. Returns render states { it (for t/layer), x, y, n, f, c, s, s0, k, reveal }.
 * Positions use power3.out(p); colour / opacity / cue presences finish by p = fastSpan (power1.out);
 * the "changed" flash peaks early and is gone by p = flashSpan.
 */
function blendItems(A, B, p, tm, riseUnits) {
  const ePos = power3out(p)
  const eFast = power1out(p / tm.fast)
  const flashEnv = p <= 0 ? 0 : p < 0.04 ? p / 0.04 : Math.max(0, 1 - (p - 0.04) / (tm.flash - 0.04))
  const aMap = new Map()
  const aOwners = new Set()
  for (const it of A) {
    aMap.set(it.key, it)
    aOwners.add(it.owner)
  }
  const bKeys = new Set()
  const out = []
  for (const b of B) {
    bKeys.add(b.key)
    const a = aMap.get(b.key)
    if (a && a.t === b.t) {
      const n = {}
      for (const k in b.n) n[k] = k in a.n ? lerp(a.n[k], b.n[k], ePos) : b.n[k]
      const f = {}
      for (const k in b.f) f[k] = k in a.f ? lerp(a.f[k], b.f[k], eFast) : b.f[k]
      const c = {}
      for (const k in b.c) c[k] = k in a.c ? mix(a.c[k], b.c[k], eFast) : b.c[k]
      if (b.s.flash) f.flash = a.s.flash && a.s.ck === b.s.ck ? 0 : 0.95 * flashEnv
      const sameS = shallowEq(a.s, b.s)
      const rs = { it: b, z: b.layer * 1e6 + b.i, x: lerp(a.x, b.x, ePos), y: lerp(a.y, b.y, ePos), n, f, c, s: b.s, s0: sameS ? null : a.s, k: eFast }
      if (!sameS && b.xfade) {
        // generic cross-fade of the whole element
        const fa = { ...f, o: (a.f.o ?? 1) * (1 - eFast) }
        const fb = { ...f, o: (b.f.o ?? 1) * eFast }
        out.push({ ...rs, f: fa, s: a.s, s0: null })
        out.push({ ...rs, f: fb, s0: null })
      } else out.push(rs)
    } else {
      // appears: fade (fast) + rise 12 px when its owner is new; links / brackets draw on
      const rising = !aOwners.has(b.owner)
      const f = { ...b.f, o: (b.f.o ?? 1) * (b.draw && rising ? 1 : eFast) }
      if (b.s.flash) f.flash = 0.95 * flashEnv
      out.push({
        it: b,
        z: b.layer * 1e6 + b.i,
        x: b.x,
        y: b.y + (rising && !b.draw ? riseUnits * (1 - ePos) : 0),
        n: b.n,
        f,
        c: b.c,
        s: b.s,
        s0: null,
        k: 1,
        reveal: b.draw && rising ? ePos : undefined,
      })
      if (a) out.push(leaving(a, eFast)) // type changed under the same key
    }
  }
  for (const a of A) if (!bKeys.has(a.key)) out.push(leaving(a, eFast))
  out.sort((u, v) => u.z - v.z)
  return out
}

function leaving(a, eFast) {
  return { it: a, z: a.layer * 1e6 + a.i + 0.5, x: a.x, y: a.y, n: a.n, f: { ...a.f, o: (a.f.o ?? 1) * (1 - eFast), flash: 0 }, c: a.c, s: a.s, s0: null, k: 1 }
}

function staticItems(items) {
  return items.map((it) => ({ it, z: it.layer * 1e6 + it.i, x: it.x, y: it.y, n: it.n, f: it.f, c: it.c, s: it.s, s0: null, k: 1 }))
}

function shallowEq(a, b) {
  for (const k in a) if (a[k] !== b[k]) return false
  for (const k in b) if (!(k in a)) return false
  return true
}

function renderStates(states, ctx) {
  let out = ''
  for (const r of states) {
    const o = r.f.o ?? 1
    if (o <= 0.001) continue
    r.t = r.it.t
    r.center = r.it.center
    r.xfade = r.it.xfade
    const inner = RENDER[r.t](r, ctx)
    if (!inner) continue
    const tr = r.x || r.y ? ` transform="translate(${num(r.x)} ${num(r.y)})"` : ''
    const opa = o < 0.999 ? ` opacity="${num(o)}"` : ''
    out += tr || opa ? `<g${tr}${opa}>${inner}</g>` : inner
  }
  return out
}

function defs(pfx) {
  let d = '<defs>'
  d +=
    `<pattern id="${pfx}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
    `<line x1="0" y1="0" x2="0" y2="6" stroke-width="1.4" stroke-linecap="round" style="${esc(st({ stroke: G.HATCH_STROKE }))}"/></pattern>`
  d +=
    `<pattern id="${pfx}-grid" width="24" height="24" patternUnits="userSpaceOnUse">` +
    `<path d="M24 0H0V24" fill="none" stroke-width="1" shape-rendering="crispEdges" style="${esc(st({ stroke: S.grid }))}"/></pattern>`
  for (const role of G.ARROW_ROLES)
    d +=
      `<marker id="${pfx}-arrow-${role}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" markerUnits="strokeWidth" orient="auto-start-reverse">` +
      `<path d="M1.5 1.5 L8.5 5 L1.5 8.5" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="${esc(st({ stroke: G.arrowVisual(role).stroke }))}"/></marker>`
  return d + '</defs>'
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * @param {SVGSVGElement|null} svgEl  the svg to draw into (null is fine for size / target / render only)
 * @param {object} opts
 *   scale        px per layout unit (site px). Default 2.
 *   density      'comfortable' | 'compact'. Default 'comfortable' (the lesson Stage).
 *   minNoteRows  note rows kept above every scene. Default 1 for comfortable, 0 for compact (as the Stage).
 *   paper        draw each scene's graph-paper card, as the site svg does. Default true.
 *   width        composite container width in layout px (default: natural size, see picture()).
 *   moveSeconds  how long the caller's A->B move lasts; sets when colour (0.16 s) and flash (0.3 s) finish.
 *   idPrefix     prefix for <defs> ids (default: fs<n>, unique per createStage call).
 */
export function createStage(svgEl, opts = {}) {
  const scale = opts.scale ?? 2
  const density = opts.density ?? 'comfortable'
  const cfg = {
    density,
    minNoteRows: opts.minNoteRows ?? (density === 'comfortable' ? 1 : 0),
    paper: opts.paper !== false,
    width: opts.width,
    notes: opts.notes,
  }
  const moveSeconds = opts.moveSeconds ?? 0.6
  const tm = { fast: Math.min(1, 0.16 / moveSeconds), flash: Math.min(1, 0.3 / moveSeconds) }
  const pfx = opts.idPrefix ?? `fs${++STAGE_COUNT}`
  const cache = new WeakMap()
  const pic = (scene) => {
    let v = cache.get(scene)
    if (!v) {
      v = picture(scene, cfg)
      cache.set(scene, v)
    }
    return v
  }

  /** Builds the svg markup for A -> B at p. Returns { w, h, body, texts }. */
  function render(sceneA, sceneB = sceneA, p = 1, { audit = false } = {}) {
    p = clamp01(Number.isFinite(p) ? p : 1)
    if (p >= 1) sceneA = sceneB
    if (p <= 0) sceneB = sceneA
    const A = pic(sceneA)
    const B = pic(sceneB)
    const same = A === B
    const ePos = power3out(p)
    const eFast = power1out(p / tm.fast)
    const w = lerp(A.w, B.w, ePos)
    const h = lerp(A.h, B.h, ePos)
    const texts = audit ? [] : null
    let body = ''
    const ctxFor = (k) => ({ pfx, k: scale * k, texts })
    const rise = 12 / scale
    // groups (composite parts) by index + kind; unmatched groups cross-fade
    const aG = new Map(A.groups.map((g) => [g.id, g]))
    const bIds = new Set()
    const wrap = (g, inner, o = 1) => {
      const t = `translate(${num(g.ox)} ${num(g.oy)})${g.k !== 1 ? ` scale(${num(g.k)})` : ''}`
      return `<g transform="${t}"${o < 0.999 ? ` opacity="${num(o)}"` : ''}>${inner}</g>`
    }
    for (const gb of B.groups) {
      bIds.add(gb.id)
      const ga = aG.get(gb.id)
      if (same || (ga && ga === gb)) {
        body += wrap(gb, renderStates(staticItems(gb.pic.items), ctxFor(gb.k)))
      } else if (ga) {
        const g = { ox: lerp(ga.ox, gb.ox, ePos), oy: lerp(ga.oy, gb.oy, ePos), k: lerp(ga.k, gb.k, ePos) }
        body += wrap(g, renderStates(blendItems(ga.pic.items, gb.pic.items, p, tm, rise / g.k), ctxFor(g.k)))
      } else if (eFast > 0) {
        body += wrap(gb, renderStates(staticItems(gb.pic.items), ctxFor(gb.k)), eFast)
      }
    }
    if (!same)
      for (const ga of A.groups) if (!bIds.has(ga.id) && eFast < 1) body += wrap(ga, renderStates(staticItems(ga.pic.items), ctxFor(ga.k)), 1 - eFast)
    const topStates = same ? staticItems(B.top) : blendItems(A.top, B.top, p, tm, rise)
    body += renderStates(topStates, ctxFor(1))
    return { w: w * scale, h: h * scale, body: `${defs(pfx)}<g transform="scale(${num(scale)})">${body}</g>`, texts }
  }

  function draw(sceneA, sceneB = sceneA, p = 1) {
    if (!svgEl) throw new Error('film-stage: createStage was given no svg element')
    const r = render(sceneA, sceneB, p)
    const W = num(r.w)
    const H = num(r.h)
    svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`)
    svgEl.setAttribute('width', W)
    svgEl.setAttribute('height', H)
    svgEl.style.overflow = 'visible'
    svgEl.innerHTML = r.body
    return { w: r.w, h: r.h }
  }

  function size(scene) {
    const P = pic(scene)
    return { w: P.w * scale, h: P.h * scale }
  }

  /** 'cell:3' | 'node:n2' | 'ptr:left' | 'window' | 'bucket:1' (composite: optional 'p<i>:' prefix). */
  function target(scene, tgt) {
    const P = pic(scene)
    let groups = P.groups
    let t = String(tgt)
    const m = /^p(\d+):(.*)$/.exec(t)
    if (m && scene.kind === 'composite') {
      groups = P.groups.filter((g) => g.id.startsWith(`${m[1]}:`))
      t = m[2]
    }
    for (const g of groups) {
      const leaf = scene.kind === 'composite' ? scene.parts[Number(g.id.split(':')[0])].scene : scene
      const info = G.resolveTarget(leaf, g.pic.layout, t)
      if (!info) continue
      const b = info.box
      const k = g.k * scale
      return { x: (g.ox + b.x * g.k) * scale, y: (g.oy + (b.y + g.pic.plan.top) * g.k) * scale, w: b.w * k, h: b.h * k }
    }
    return null
  }

  /** Every text drawn for this scene, with its size in svg px: [{ text, px, exempt, what }]. */
  function texts(scene) {
    return render(scene, scene, 1, { audit: true }).texts
  }

  return { draw, size, target, texts, render, scale, density }
}
