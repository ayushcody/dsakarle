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
const ease1 = power1out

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
// Render context: collects text sizes (for the 32 px audit), the text floor and the id prefix.
// ---------------------------------------------------------------------------

let STAGE_COUNT = 0

/**
 * Box recorder. While REC is set, every primitive drawn adds its box (in the coordinates of whoever set
 * REC) to REC.boxes. One code path gives both the tight content bounds (fit.js crops to them) and the
 * per-item boxes the collision pass uses. `aux` boxes (a tag's ring around its cell, a window's wash, a
 * note's arrow) count for bounds but not for collisions, because they overlap their anchor on purpose.
 */
let REC = null
function recBox(x0, y0, x1, y1, aux) {
  if (!REC || (aux && !REC.aux)) return
  const t = REC.tf
  REC.boxes.push({
    x0: t.x + t.s * Math.min(x0, x1),
    y0: t.y + t.s * Math.min(y0, y1),
    x1: t.x + t.s * Math.max(x0, x1),
    y1: t.y + t.s * Math.max(y0, y1),
  })
}
/** Runs fn with the recorder's transform moved by translate(dx dy) scale(s). */
function withTf(dx, dy, s, fn) {
  if (!REC) return fn()
  const prev = REC.tf
  REC.tf = { x: prev.x + prev.s * dx, y: prev.y + prev.s * dy, s: prev.s * s }
  try {
    return fn()
  } finally {
    REC.tf = prev
  }
}
/** Box of an absolute M/L/Q/C path (the sketch.ts output), curves sampled rather than their control points. */
function pathBox(d) {
  const nums = String(d).match(/-?\d*\.?\d+(?:e-?\d+)?/gi)
  const cmds = String(d).match(/[MLQCZ]/gi) || []
  if (!nums) return null
  const v = nums.map(Number)
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  const add = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  let i = 0
  let cx = 0, cy = 0
  for (const c of cmds) {
    const C = c.toUpperCase()
    if (C === 'Z') continue
    if (C === 'M' || C === 'L') { cx = v[i]; cy = v[i + 1]; add(cx, cy); i += 2 }
    else if (C === 'Q') {
      const [qx, qy, ex, ey] = v.slice(i, i + 4)
      for (const t of [0.25, 0.5, 0.75]) add((1 - t) ** 2 * cx + 2 * (1 - t) * t * qx + t * t * ex, (1 - t) ** 2 * cy + 2 * (1 - t) * t * qy + t * t * ey)
      cx = ex; cy = ey; add(cx, cy); i += 4
    } else if (C === 'C') {
      const [ax, ay, bx, by, ex, ey] = v.slice(i, i + 6)
      for (const t of [0.25, 0.5, 0.75]) {
        const u = 1 - t
        add(u ** 3 * cx + 3 * u * u * t * ax + 3 * u * t * t * bx + t ** 3 * ex, u ** 3 * cy + 3 * u * u * t * ay + 3 * u * t * t * by + t ** 3 * ey)
      }
      cx = ex; cy = ey; add(cx, cy); i += 6
    }
  }
  return Number.isFinite(x0) ? { x0, y0, x1, y1 } : null
}

/** Advance-width factors (em) for the box estimates: font-metric-free, like the site's own layout code. */
const EM = { mono: 0.6, sans: 0.55, hand: 0.42 }
const emOf = (font) => (font === SANS ? EM.sans : font === HAND ? EM.hand : EM.mono)
/** The size a text actually renders at: never below the stage's text floor (local layout px). */
const fl = (ctx, fs) => Math.max(fs, (ctx && ctx.floor) || 0)
/** Estimated width of a one-line text. */
const textW = (str, fs, font = MONO) => String(str).length * fs * emOf(font)

/** <text> with the site's attributes, raised to the text floor. Every stage text goes through here or is recorded alike. */
function T(ctx, x, y, str, fs, o = {}) {
  const size = fl(ctx, fs)
  if (ctx.texts) ctx.texts.push({ text: String(str), px: size * ctx.k, exempt: false, what: o.what || '' })
  if (REC) {
    const w = textW(o.raw ? String(str).replace(/<[^>]*>/g, '') : str, size, o.font || MONO)
    const ax = o.anchor === 'middle' ? x - w / 2 : o.anchor === 'end' ? x - w : x
    const [t0, t1] = o.central ? [y - size * 0.5, y + size * 0.5] : [y - size * 0.78, y + size * 0.22]
    if (o.transform && /rotate\(-?90\)/.test(o.transform)) {
      // rotate(±90) about the origin of the text's own coords (x, y are 0 for the grid label)
      recBox(t0, -(ax + w), t1, -ax)
    } else recBox(ax, t0, ax + w, t1)
  }
  const a = [`x="${num(x)}"`, `y="${num(y)}"`]
  if (o.anchor) a.push(`text-anchor="${o.anchor}"`)
  if (o.central) a.push('dominant-baseline="central"')
  a.push(`font-size="${num(size)}"`)
  if (o.weight) a.push(`font-weight="${o.weight}"`)
  if (o.sw) a.push(`stroke-width="${o.sw}" stroke-linejoin="round"`)
  if (o.transform) a.push(`transform="${o.transform}"`)
  const style = st({ fill: o.fill, stroke: o.stroke, 'paint-order': o.stroke ? 'stroke' : undefined, 'font-family': o.font || MONO, 'letter-spacing': o.ls })
  return `<text ${a.join(' ')} style="${esc(style)}">${o.raw ? str : esc(str)}</text>`
}

function polyEl(points, fill) {
  if (REC) {
    const v = points.split(/[ ,]+/).map(Number)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (let i = 0; i + 1 < v.length; i += 2) { x0 = Math.min(x0, v[i]); x1 = Math.max(x1, v[i]); y0 = Math.min(y0, v[i + 1]); y1 = Math.max(y1, v[i + 1]) }
    recBox(x0, y0, x1, y1)
  }
  return `<polygon points="${points}" style="fill:${esc(fill)}"/>`
}

function pathEl(d, o = {}) {
  if (REC) {
    const b = pathBox(d)
    const pad = (o.sw || 1) / 2
    if (b) recBox(b.x0 - pad, b.y0 - pad, b.x1 + pad, b.y1 + pad, o.aux)
  }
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
  if (REC) recBox(x, y, x + Math.max(0, w), y + Math.max(0, h), o.aux)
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
  if (REC) recBox(cx - r, cy - r, cx + r, cy + r, o.aux)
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
  const { n } = r
  // A centred rect frame draws in its own top-left coords; the recorder follows the same translate.
  if (r.center && n.w !== undefined) {
    const out = withTf(-n.w / 2, -n.h / 2, 1, () => frameBody(r, ctx))
    return `<g transform="translate(${num(-n.w / 2)} ${num(-n.h / 2)})">${out}</g>` + renderOutsideCentred(r, ctx)
  }
  return frameBody(r, ctx)
}

function frameBody(r, ctx) {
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
  // ✓ / ✕ badge on the corner: the disc grows with its glyph (glyph at the text floor, disc ≥ the site's r 8).
  const gfs = fl(ctx, 11)
  const br = Math.max(8, gfs * 0.72)
  const badgeCx = rect ? b.w - 2 : b.w / 2 - 4 + b.x
  // at the site's size the disc sits on the corner; raised to the floor it would cover the value, so it rises
  // until its lower edge clears the value's top (the value is centred in the shape)
  const siteCy = rect ? 2 : b.y + 4
  const badgeCy = gfs > 11 ? Math.min(siteCy, (rect ? b.h / 2 : 0) - 0.42 * gfs - br - 1) : siteCy
  const badge = (glyph, cx, role) =>
    circleEl(cx, badgeCy, br, { fill: MV[role].stroke }) +
    T(ctx, cx, badgeCy + 0.5, glyph, 11, { anchor: 'middle', central: true, weight: 700, fill: S.raised, what: 'badge glyph' })
  if (f.found > 0) g += op(f.found, badge('✓', f.error > 0.5 ? badgeCx - 2 * br - 2 : badgeCx, 'found'))
  if (f.error > 0) g += op(f.error, badge('✕', badgeCx, 'error'))
  let out = op(f.go, g)
  out += renderOutside(r, ctx, b)
  return out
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
      // two lines: the site's 36% / 72% rows, pushed apart when floored text would make them touch
      const y1 = Math.min(n.h * 0.36, n.h / 2 - 0.56 * fl(ctx, n.font))
      const y2 = Math.max(n.h * 0.72, n.h / 2 + 0.56 * fl(ctx, n.rfont))
      let g = xf(r, 'label', (label) =>
        T(ctx, n.w / 2, hasSecond ? y1 : n.h / 2 + 0.5, label, n.font, {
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
        return T(ctx, n.w / 2, y2, res, n.rfont, { anchor: 'middle', central: true, weight: 600, fill, what: 'call result' })
      })
      if (pruned) g += T(ctx, n.w / 2, y2, 'pruned', n.rfont, { anchor: 'middle', central: true, fill: S.ink3, what: 'call pruned' })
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

/** Text drawn beside the ShapeFrame group (not faded with it): bucket numbers, call badges. */
function renderOutside(r, ctx) {
  const { n, s } = r
  if (s.kid === 'cell' && s.index !== '')
    return T(ctx, n.w / 2, n.h + 16 + (fl(ctx, 11) - 11) * 0.78, s.index, 11, { anchor: 'middle', fill: S.ink3, what: 'index label' })
  if (s.kid === 'bucket')
    return T(ctx, -10, n.h / 2 + 0.5, s.index, 12, { anchor: 'end', central: true, weight: 600, fill: S.ink3, what: 'bucket index' })
  if (s.kid === 'chip' && s.status === 'pruned') {
    const gfs = fl(ctx, 11)
    const br = Math.max(8, gfs * 0.72)
    // raised to the floor, the disc rises off the chip's label (as frameBody's ✓ / ✕ badges do)
    const cy = gfs > 11 ? Math.min(2, -br * 0.6) : 2
    return (
      circleEl(n.w - 2, cy, br, { fill: MV.error.stroke }) +
      T(ctx, n.w - 2, cy + 0.5, '✕', 11, { anchor: 'middle', central: true, weight: 700, fill: S.raised, what: 'badge glyph' })
    )
  }
  return ''
}

/** Node-centred extras (none since node ids became their own items, see buildList). */
function renderOutsideCentred() {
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
  if (withRing && t.cellW !== undefined) Object.assign(n, { cw: t.cellW, ch: t.cellH, ry: 8 - 3 + (t.offset || 0) }) // ring round the cell, whatever the stack rank
  return item('tag', key, key, layer, t.x, ty, n, {}, {}, { name: t.name, role: t.role, ring: withRing && t.cellW !== undefined ? 1 : 0 }, {
    xfade: true,
    sat: { dx: 0, dy: below ? 1 : -1, prio: 1, rank: t.offset || 0 },
  })
}

function renderTag(r, ctx) {
  const { n, s } = r
  const vis = G.POINTER_VISUAL[s.role]
  const TRI = 8
  const fs = fl(ctx, 12)
  // Text grows away from the cell it points at: the gap to the triangle stays the site's.
  if (s.role === 'ptrA')
    return (
      polyEl(`0,0 ${-TRI * 0.75},${TRI} ${TRI * 0.75},${TRI}`, vis.fill) +
      T(ctx, 0, TRI + 13 + (fs - 12) * 0.78, s.name, 12, { anchor: 'middle', weight: 600, fill: vis.text, what: 'pointer tag' })
    )
  if (s.role === 'ptrB')
    return (
      polyEl(`0,0 ${-TRI * 0.75},${-TRI} ${TRI * 0.75},${-TRI}`, vis.fill) +
      T(ctx, 0, -TRI - 5, s.name, 12, { anchor: 'middle', weight: 600, fill: vis.text, what: 'pointer tag' })
    )
  const pillH = Math.max(18, fs * 1.5)
  const pillW = Math.max(28, textW(s.name, fs) + fs * 1.15)
  let g = ''
  // the ring stays round the cell when the collision pass has moved the tag (n.ry follows the move)
  if (s.ring) g += rectEl(-n.cw / 2 - 3, n.ry ?? 8 - 3, n.cw + 6, n.ch + 6, 9, { fillAttr: 'none', sw: RW, stroke: vis.stroke, aux: true })
  g += rectEl(-pillW / 2, -2 - pillH, pillW, pillH, pillH / 2, { sw: RW, fill: vis.fill, stroke: vis.stroke })
  g += T(ctx, 0, -2 - pillH / 2, s.name, 12, { anchor: 'middle', central: true, weight: 600, fill: vis.text, what: 'pointer tag' })
  return g
}

/** A plain text item. s.text is cross-faded; the rest of the look is in s.look (fixed per key). */
function textItem(key, layer, x, y, text, fs, look = {}) {
  return item('text', key, key, layer, x, y, { fs }, {}, {}, { text: String(text), ...look })
}
function renderText(r, ctx) {
  const { n, s } = r
  // A label hung below its anchor keeps its top edge where the site put it and grows downwards.
  const dy = s.grow === 'down' ? (fl(ctx, n.fs) - n.fs) * 0.78 : 0
  return xf(r, 'text', (text) =>
    T(ctx, 0, dy, text, n.fs, {
      anchor: s.anchor,
      central: !!s.central,
      weight: s.weight,
      fill: s.fill,
      font: s.font,
      ls: s.ls,
      transform: s.rotate ? `rotate(${s.rotate})` : undefined,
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
    const wash = rectEl(lo - 4, n.washY, hi - lo + 8, n.washH, 10, { fill: G.WINDOW_VISUAL.wash, aux: true })
    const d = G.sketchBracket(lo, hi, n.y, { seed: 3, depth: 8, side: 'below' })
    return (
      op(r.reveal === undefined ? 1 : r.reveal, wash) +
      pathEl(d, { sw: G.WINDOW_VISUAL.cue.strokeWidth, cap: 'round', join: 'round', stroke: G.WINDOW_VISUAL.stroke, reveal: r.reveal })
    )
  },
  note(r, ctx) {
    // primitives/Annotation.tsx (raised to the text floor; a note under the scene grows downwards)
    const { n, s } = r
    const lines = s.text.split('\n')
    // a picture's callouts may be drawn larger than the floor (n.ns: their size over the text floor)
    const fs = Math.max(fl(ctx, n.fs), (ctx.floor || 0) * (n.ns || 1))
    // write-on (ctx.noteP: text -> 0..1, the stills' callouts): the text is revealed left to right over the
    // first 60%, then its arrow draws on. The box is recorded whatever the progress, so nothing moves.
    const wp = ctx.noteP ? clamp01(ctx.noteP(s.text) / 0.6) : 1
    const ap = ctx.noteP ? clamp01((ctx.noteP(s.text) - 0.4) / 0.6) : 1
    const widest = Math.max(...lines.map((l) => l.length))
    const textW = widest * fs * EM.hand
    const textH = lines.length * fs * 1.05
    const x = n.x0
    const under = s.tip && n.ty < n.y0
    const y = n.y0 + (under ? (fs - n.fs) * 0.78 : 0)
    const cx = s.align === 'start' ? x + textW / 2 : s.align === 'end' ? x - textW / 2 : x
    if (ctx.texts) ctx.texts.push({ text: s.text, px: fs * ctx.k, exempt: false, what: 'note' })
    recBox(cx - textW / 2, y - fs * 0.78, cx + textW / 2, y + textH - fs * 0.78)
    let g = `<text x="${num(x)}" y="${num(y)}" text-anchor="${s.align}" font-size="${num(fs)}" font-weight="500" style="${esc(st({ fill: S.ink2, 'font-family': HAND }))}">`
    lines.forEach((line, i) => {
      g += `<tspan x="${num(x)}" dy="${i === 0 ? 0 : num(fs * 1.05)}">${esc(line)}</tspan>`
    })
    g += '</text>'
    if (wp <= 0) g = ''
    else if (wp < 1) {
      const id = `${ctx.pfx}-nw-${G.hashSeed(s.text)}`
      const x0 = cx - textW / 2 - fs * 0.3
      g = `<clipPath id="${id}"><rect x="${num(x0)}" y="${num(y - fs * 1.2)}" width="${num((textW + fs * 0.6) * ease1(wp))}" height="${num(textH + fs * 1.2)}"/></clipPath><g clip-path="url(#${id})">${g}</g>`
    }
    if (s.tip && ap <= 0) {
      // reserve the arrow's box (bounds), draw nothing yet
      const target = { x: n.tx, y: n.ty }
      recBox(Math.min(target.x, cx), Math.min(target.y, y), Math.max(target.x, cx), Math.max(target.y, y), true)
    } else if (s.tip) {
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
        aux: true,
        reveal: ap < 0.999 ? ap : undefined,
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
    // the pill grows around its text when the text is raised to the floor
    const { w, h, rx } = pillSize(n, s.text, fl(ctx, 11), s.what)
    return (
      rectEl(-w / 2, -h / 2, w, h, rx, { sw: 1.2, fill: c.fill, stroke: c.stroke }) +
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
      polyEl('0,0 9,-6 9,6', vis.fill) +
      T(ctx, 14, 0.5, 'top', 12, { central: true, weight: 600, fill: vis.text, what: 'stack top tag' })
    )
  },
  flag(r, ctx) {
    // kinds/grid.tsx Flag
    const { n, s } = r
    const vis = G.pointerVisual(s.role)
    const up = s.side === 'below'
    // pill, triangle and gaps scale with the text when it is raised to the floor
    const fs = fl(ctx, 11)
    const u = fs / 11
    const tri = (up ? [-3.5, 2.5, 3.5, 2.5, 0, -3] : [-3.5, -2.5, 3.5, -2.5, 0, 3]).map((v, i) => num(v * u + (i % 2 ? 0.5 : 0))).join(' ').replace(/(\S+) (\S+)/g, '$1,$2')
    const h = Math.max(n.h, fs * 1.45)
    const w = Math.max(n.w, 17 * u + textW(s.name, fs) + 8 * u)
    const l = -w / 2
    return (
      rectEl(l, -h / 2, w, h, h / 2, { sw: 1.5, fill: S.raised, stroke: vis.stroke }) +
      withTf(l + 10 * u, 0, 1, () => polyEl(tri, vis.stroke)).replace('<polygon', `<polygon transform="translate(${num(l + 10 * u)} 0)"`) +
      T(ctx, l + 17 * u, 0.5, s.name, 11, { central: true, weight: 600, fill: vis.text, what: 'grid pointer flag' })
    )
  },
  hashing(r, ctx) {
    // HashMapScene hashing line: "key  →  hash = h  →  h % m = b"
    const { n } = r
    return xf(r, 'sig', (sig) => {
      const [keyText, mid, bucketText] = sig.split('\u0001')
      const fs = fl(ctx, n.fs)
      if (ctx.texts) ctx.texts.push({ text: `${keyText}${mid}${bucketText}`, px: fs * ctx.k, exempt: false, what: 'hashing line' })
      recBox(0, -fs * 0.78, textW(`${keyText}${mid}${bucketText}`, fs), fs * 0.22)
      return (
        `<text x="0" y="0" font-size="${num(fs)}" style="${esc(st({ fill: S.ink2, 'font-family': MONO }))}">` +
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
  if (w)
    items.push(
      item('window', 'window', 'window', 1, 0, 0, { x1: w.x1, x2: w.x2, y: w.y, washY: w.washY, washH: w.washH }, {}, {}, {}, { draw: true, sat: { dx: 0, dy: 1, prio: 2 } }),
    )
  if (L.label)
    items.push(
      Object.assign(
        textItem('label', 2, L.label.x, L.label.y, L.label.text, density === 'compact' ? 12 : 14, {
          anchor: 'end',
          central: 1,
          weight: 600,
          fill: S.ink2,
          what: 'array label',
        }),
        { sat: { dx: -1, dy: 0, prio: 1 } },
      ),
    )
  for (const c of L.cells) items.push(cellItem(`cell-${c.index}`, 3, c, { seed: c.index + 1 }))
  // Index labels hang under their cells (the site draws them in Cell.tsx at y = h + 16); separate items so
  // the collision pass can keep pointer tags and the window bracket clear of them once they are enlarged.
  for (const c of L.cells) {
    const it = textItem(`idx-${c.index}`, 3, c.x + c.w / 2, c.y + c.h + 16, c.index, 11, { anchor: 'middle', fill: S.ink3, grow: 'down', what: 'index label' })
    it.owner = `cell-${c.index}`
    it.sat = { dx: 0, dy: 1, prio: 0 }
    items.push(it)
  }
  if (L.addressRow) {
    const a = L.addressRow
    const addr = (key, x, text, anchor) => {
      const it = textItem(key, 4, x, a.y, text, 10.5, { anchor, fill: S.ink3, grow: 'down', what: 'address' })
      it.sat = { dx: 0, dy: 1, prio: 0.5 }
      return it
    }
    items.push(addr('addr-label', a.labelX, 'addr', 'end'))
    for (const c of L.cells) items.push(addr(`addr-${c.index}`, c.x + c.w / 2, c.address, 'middle'))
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
  for (const nd of L.nodes) {
    items.push(nodeItem(`node-${nd.id}`, 3, nd.cx, nd.cy, { w: nd.w, h: nd.h, value: nd.value, marks: nd.marks, seed: G.hashSeed(nd.id) + 1 }))
    // Node.tsx's id label under the node (y = h/2 + 16), as its own item for the collision pass
    const id = textItem(`id-${nd.id}`, 3, nd.cx, nd.cy + nd.h / 2 + 16, nd.id, 11, { anchor: 'middle', fill: S.ink3, grow: 'down', what: 'node id' })
    id.owner = `node-${nd.id}`
    id.sat = { dx: 0, dy: 1, prio: 0 }
    items.push(id)
  }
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
  for (const t of L.tags) {
    const tg = tagItem(`ptr-${t.key}`, 6, t, false)
    tg.node = t.nodeId // the node it hangs off (planFrames keeps a below-tag between its node and the children)
    items.push(tg)
  }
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
    // grows away from its node
    const vx = b.cx - nd.cx
    const vy = b.cy - nd.cy
    const len = Math.hypot(vx, vy) || 1
    items[items.length - 1].sat = { dx: vx / len, dy: vy / len, prio: 1 }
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
      items.push(textItem(`idx-${s.index}`, 2, L.indexX, s.y + s.h / 2 + 0.5, s.index, 11, { anchor: 'end', central: 1, fill: S.ink3, what: 'index label' }))
  if (L.emptyLabel) items.push(textItem('empty', 2, L.emptyLabel.x, L.emptyLabel.y, 'empty', 12, { anchor: 'middle', central: 1, fill: S.ink3, what: 'stack empty' }))
  const footer = textItem('footer', 2, L.footer.x, L.footer.y, L.footer.text, fs - 1, { anchor: 'middle', fill: S.ink3, grow: 'down', what: 'stack footer' })
  footer.sat = { dx: 0, dy: 1, prio: 0 }
  items.push(footer)
  if (L.topTag) items.push(item('topTag', 'top', 'top', 3, L.topTag.x, L.topTag.y))
  const inc = L.incoming
  if (inc) {
    const k = `incoming-${inc.direction}-${inc.value}`
    items.push(arrowItem(`${k}-arrow`, k, 4, inc.from, inc.to, { role: 'focus', seed: inc.direction === 'push' ? 21 : 22 }))
    const cell = cellItem(`${k}-cell`, 4, { ...inc.slab, value: inc.value, marks: ['focus'] }, { seed: 31, rx: 7, fs: compact ? 15 : 18 })
    cell.owner = k
    items.push(cell)
    const cap = textItem(`${k}-cap`, 4, inc.caption.x, inc.caption.y, inc.caption.text, 11, { anchor: 'middle', weight: 600, fill: S.ink3, grow: 'down', what: 'push/pop caption' })
    cap.owner = k
    cap.sat = { dx: 0, dy: 1, prio: 0 }
    items.push(cap)
  }
  return items
}

function buildGrid(scene, L, density) {
  const items = []
  const labelSize = density === 'compact' ? 10 : 11
  if (L.label)
    items.push(
      Object.assign(textItem('label', 0, L.label.x, L.label.y, L.label.text, 12, { anchor: 'middle', central: 1, weight: 600, fill: S.ink2, rotate: -90, what: 'grid label' }), {
        sat: { dx: -1, dy: 0, prio: 1 },
      }),
    )
  for (const l of L.colLabels) {
    const it = textItem(l.key, 1, l.x, l.y, l.text, labelSize, { anchor: 'middle', fill: S.ink3, what: 'column label' })
    it.sat = { dx: 0, dy: -1, prio: 0 }
    items.push(it)
  }
  for (const l of L.rowLabels) {
    const it = textItem(l.key, 1, l.x, l.y, l.text, labelSize, { anchor: 'end', central: 1, fill: S.ink3, what: 'row label' })
    it.sat = { dx: -1, dy: 0, prio: 0 }
    items.push(it)
  }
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
  for (const f of L.flags)
    items.push(
      item('flag', `ptr-${f.key}`, `ptr-${f.key}`, 5, f.x, f.y, { w: f.w, h: f.h }, {}, {}, { name: f.name, role: f.role, side: f.side }, {
        xfade: true,
        sat: { dx: 0, dy: f.side === 'below' ? 1 : -1, prio: 1 },
      }),
    )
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
const CAPTION_FS = 13

// ---------------------------------------------------------------------------
// Text floor: collision pass
// ---------------------------------------------------------------------------
//
// With a text floor the stage's small labels (pointer tags, index labels, badges, notes …) are drawn larger
// than the site draws them, so they can run into each other. Shapes (cells, nodes, chips, slabs) keep the
// site's layout exactly. Every label that hangs off a shape is a "satellite" with an outward direction
// (sat: {dx, dy, prio}); the pass places satellites in a fixed order (nearest lane first: index labels, then
// tags by stack rank, then window bracket, then notes) and slides each one outward along its direction
// until its box clears every shape and every satellite placed before it. Boxes come from the same draw
// code (the recorder), so the pass is a pure function of the layout and the floor.

/** A weight chip / badge pill raised to font size fs: scaled as a whole (keeps the site's pill shape), then widened for its text. */
function pillSize(n, text, fs, what) {
  if (what === 'edge weight') {
    // an edge weight is a small square-cornered tag sitting on its edge, never a round pill: at the film's
    // text floor a pill round one digit is as round and as big as a node, and reads as one
    const h = Math.max(n.h, fs * 1.18)
    return { w: Math.max(n.w, textW(text, fs) + fs * 0.5), h, rx: Math.min(h * 0.12, 3) }
  }
  const k = Math.max(1, (fs * 1.4) / n.h)
  const h = n.h * k
  return { w: Math.max(n.w * k, textW(text, fs) + h * 0.7), h, rx: h / 2 }
}

// ---------------------------------------------------------------------------
// Text floor: shapes that hold text grow around it, and the layout re-spaces to keep the site's gaps
// ---------------------------------------------------------------------------
//
// A cell / node / chip keeps the site's centre and only grows when its floored text would not fit inside
// it (one size per kind, so a row of cells stays a row of equal cells; chips keep their own widths). When
// grown shapes would close a gap the site left between two shapes, the whole layout is stretched — one
// x factor and one y factor, the smallest that restore every such gap — so the picture keeps the site's
// arrangement and proportions between shapes. Hash chains re-space inside their bucket instead (the
// bucket row is already as wide as the stage). Everything else (links, edges, tags, labels, brackets,
// notes) follows the shape it hangs off: a point outside a shape keeps its distance from the shape's
// edge; a point inside keeps its relative position.

const ATTACH = 48 // layout px: a point this close to a shape hangs off that shape

function frameGeom(it) {
  const n = it.n
  if (it.t === 'chipLabel') return { cx: it.x, cy: it.y, w: n.w, h: n.h, pill: true }
  if (n.r !== undefined) return { cx: it.x, cy: it.y, w: 2 * n.r, h: 2 * n.r, circle: true, r: n.r }
  if (it.center) return { cx: it.x, cy: it.y, w: n.w, h: n.h }
  return { cx: it.x + n.w / 2, cy: it.y + n.h / 2, w: n.w, h: n.h }
}
const geomBox = (g) => ({ x0: g.cx - g.w / 2, y0: g.cy - g.h / 2, x1: g.cx + g.w / 2, y1: g.cy + g.h / 2 })

/** Size a text-holding shape needs for its text at the floor F (null: no text / nothing to hold). */
function needOf(it, F) {
  const { s, n } = it
  if (it.t === 'chipLabel') return pillSize(n, s.text, Math.max(11, F), s.what)
  const str = (v) => (v === null || v === undefined || v === '\u0000' ? '' : String(v))
  switch (s.kid) {
    // paddings are in text heights, so a shape still reads as a box round its text at any scale
    case 'cell': {
      const t = str(s.text)
      return t ? { w: Math.max(textW(t, F) + 0.5 * F, 1.4 * F), h: 1.4 * F } : null
    }
    case 'node': {
      const t = str(s.text)
      if (!t) return null
      if (s.shape === 'circle') return { r: Math.hypot(textW(t, F) / 2, F * 0.36) + 0.2 * F }
      return { w: textW(t, F) + 0.6 * F, h: F * 1.4 }
    }
    case 'null':
      return { w: textW('null', F) + 0.5 * F, h: F * 1.4 }
    case 'chip': {
      const two = s.result !== '' || s.status === 'pruned'
      const lines = [s.label, s.result || (s.status === 'pruned' ? 'pruned' : '')]
      return { w: Math.max(...lines.map((l) => textW(l, F))) + 0.6 * F, h: two ? F * 2.45 : F * 1.4 }
    }
    case 'sbox':
      return { w: textW(s.label, F) + 0.6 * F, h: F * 1.3 }
    case 'wall':
      return { w: F * 1.2, h: F * 1.2 }
    default:
      return null
  }
  void n
}

/** New centre / size of every frame (key -> geom), from growth and the kind's re-spacing rule. */
/**
 * Call trees: the site's own placement rule (components/stage/scenes/kinds/call-tree layout: a call's
 * subtree is as wide as its chip or its children side by side, whichever is wider; levels are one chip
 * plus the level gap apart; the call-stack column sits right of the tree, boxes stacked up from its
 * floor), run again with the chips and boxes grown for their floored text. Gaps are the site's.
 */
const CALL_METRICS = { comfortable: { chipGap: 14, levelGap: 34, colGap: 34, boxGap: 4, header: 24 }, compact: { chipGap: 10, levelGap: 26, colGap: 26, boxGap: 3, header: 20 } }
function planCallTree(items, L, F, old, neu) {
  const m0 = CALL_METRICS[L.density] || CALL_METRICS.comfortable
  // the site's gaps, never closer than a fraction of a text height (so links and levels stay readable)
  const m = { ...m0, chipGap: Math.max(m0.chipGap, 0.25 * F), levelGap: Math.max(m0.levelGap, 0.45 * F), colGap: Math.max(m0.colGap, 0.5 * F) }
  const chips = L.chips
  if (!chips.length && !L.stack.boxes.length) return null
  const it0 = chips.length ? items.find((it) => it.key === `call-${chips[0].id}`) : null
  const dy0 = it0 ? it0.y - chips[0].y : 0 // the note band shift
  const H = Math.max(L.chips[0]?.h || 0, ...chips.map((c) => neu.get(`call-${c.id}`).h))
  for (const c of chips) neu.get(`call-${c.id}`).h = H
  const w = (id) => neu.get(`call-${id}`).w
  const kids = new Map()
  const roots = []
  const byId = new Map(chips.map((c) => [c.id, c]))
  for (const c of chips) {
    if (c.parent && byId.has(c.parent)) {
      if (!kids.has(c.parent)) kids.set(c.parent, [])
      kids.get(c.parent).push(c.id)
    } else roots.push(c.id)
  }
  const span = new Map()
  const subW = (id) => {
    const ks = kids.get(id) || []
    const total = ks.reduce((a, k) => a + subW(k), 0) + Math.max(0, ks.length - 1) * m.chipGap
    const v = Math.max(w(id), total)
    span.set(id, v)
    return v
  }
  const left0 = chips.length ? Math.min(...chips.map((c) => c.x)) : 0
  const padTop = chips.length ? Math.min(...chips.map((c) => c.y)) : 0
  let x = left0
  let maxDepth = 0
  const place = (id, left) => {
    const c = byId.get(id)
    const g = neu.get(`call-${id}`)
    g.cx = left + span.get(id) / 2
    g.cy = dy0 + padTop + c.depth * (H + m.levelGap) + H / 2
    maxDepth = Math.max(maxDepth, c.depth)
    const ks = kids.get(id) || []
    const total = ks.reduce((a, k) => a + span.get(k), 0) + Math.max(0, ks.length - 1) * m.chipGap
    let kx = left + (span.get(id) - total) / 2
    for (const k of ks) {
      place(k, kx)
      kx += span.get(k) + m.chipGap
    }
  }
  roots.forEach((r, i) => {
    subW(r)
    if (i) x += m.chipGap * 2
    place(r, x)
    x += span.get(r)
  })
  const treeRight = chips.length ? x : left0
  const treeH = chips.length ? (maxDepth + 1) * H + maxDepth * m.levelGap : 0
  // the column: boxes one width (their widest label, or the header if wider), stacked up from the floor
  const col = L.stack
  const boxes = col.boxes.map((b) => neu.get(`stk-${b.id}`))
  const headerLines = wrapWords(col.header.text, F, Math.max(col.boxes[0]?.w || 0, ...boxes.map((g) => g.w)))
  const colW = Math.max(col.box.w, ...boxes.map((g) => g.w), ...headerLines.map((l) => textW(l, F) + 8))
  const bh = Math.max(0, ...boxes.map((g) => g.h))
  const headerH = Math.max(m.header, headerLines.length * F * 1.2 + 4)
  const rows = Math.max(1, boxes.length)
  const boxH = bh || Math.max(col.empty ? col.empty.h : 26, F * 1.3)
  const colH = headerH + rows * boxH + (rows - 1) * m.boxGap + 8
  const floorY = dy0 + padTop + Math.max(treeH, colH)
  const colX = Math.max(col.box.x, treeRight + m.colGap)
  col.boxes.forEach((b, j) => {
    const g = neu.get(`stk-${b.id}`)
    g.w = colW
    g.h = boxH
    g.cx = colX + colW / 2
    g.cy = floorY - 6 - (j + 1) * boxH - j * m.boxGap + boxH / 2
  })
  return { colX, colW, floorY, colTop: floorY - colH, headerLines, headerH, boxH, top: dy0 + padTop, colGap: m.colGap }
}

function planFrames(items, kind, F, L) {
  const frames = items.filter((it) => it.t === 'frame' || it.t === 'chipLabel')
  const old = new Map(frames.map((it) => [it.key, frameGeom(it)]))
  // containers (a hash bucket holds its chain) neither grow nor count as neighbours
  const contains = (a, b) => a.cx - a.w / 2 <= b.cx - b.w / 2 && a.cx + a.w / 2 >= b.cx + b.w / 2 && a.cy - a.h / 2 <= b.cy - b.h / 2 && a.cy + a.h / 2 >= b.cy + b.h / 2
  const container = new Set(frames.filter((a) => frames.some((b) => b !== a && contains(old.get(a.key), old.get(b.key)))).map((a) => a.key))
  // growth: one size per class (kid + shape); chips and rect nodes keep their own widths
  const cls = (it) => (it.t === 'chipLabel' ? `pill|${it.key}` : `${it.s.kid}|${it.s.shape}`)
  const classNeed = new Map()
  for (const it of frames) {
    if (container.has(it.key)) continue
    const nd = needOf(it, F)
    if (!nd) continue
    const c = classNeed.get(cls(it)) || { w: 0, h: 0, r: 0 }
    classNeed.set(cls(it), { w: Math.max(c.w, nd.w || 0), h: Math.max(c.h, nd.h || 0), r: Math.max(c.r, nd.r || 0) })
  }
  const neu = new Map()
  for (const it of frames) {
    const g = old.get(it.key)
    const c = classNeed.get(cls(it))
    if (!c || container.has(it.key)) {
      neu.set(it.key, { ...g })
      continue
    }
    if (g.circle) {
      const r = Math.max(g.r, c.r)
      neu.set(it.key, { ...g, r, w: 2 * r, h: 2 * r })
    } else {
      const own = needOf(it, F)
      const perItem = it.t === 'chipLabel' || it.s.kid === 'chip' || (it.s.kid === 'node' && kind === 'hash-map')
      const w = Math.max(g.w, perItem ? (own ? own.w : 0) : c.w)
      neu.set(it.key, { ...g, w, h: Math.max(g.h, c.h) })
    }
  }
  if (kind === 'hash-map') {
    // re-space each chain from its first entry, keeping the site's gap between entries
    const rows = new Map()
    for (const it of frames) {
      if (container.has(it.key) || it.s.kid !== 'node') continue
      const g = old.get(it.key)
      const k = Math.round(g.cy)
      if (!rows.has(k)) rows.set(k, [])
      rows.get(k).push(it.key)
    }
    for (const keys of rows.values()) {
      keys.sort((a, b) => old.get(a).cx - old.get(b).cx)
      let cursor = null
      let prevOld = null
      for (const k of keys) {
        const o = old.get(k)
        const g = neu.get(k)
        // keep the site's gap, but never less than one text height: the chain link arrow lives there
        const gap = prevOld ? Math.max(o.cx - o.w / 2 - (prevOld.cx + prevOld.w / 2), F) : 0
        const left = cursor === null ? o.cx - o.w / 2 : cursor + gap
        g.cx = left + g.w / 2
        cursor = left + g.w
        prevOld = o
      }
    }
    return { old, neu, sx: 1, sy: 1, container }
  }
  if (kind === 'call-tree' && L) {
    const col = planCallTree(items, L, F, old, neu)
    return { old, neu, sx: 1, sy: 1, col, container }
  }
  // stretch: the smallest x / y factors that give back every gap the site left between two shapes
  let sx = 1
  let sy = 1
  // pills (edge weights, badges) are not shapes to space out: badges slide off their node in the collision
  // pass; an edge weight needs its edge long enough to sit between its two nodes (below)
  const keys = frames.map((f) => f.key).filter((k) => !container.has(k) && !old.get(k).pill)
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const a = old.get(keys[i])
      const b = old.get(keys[j])
      const ga = Math.abs(b.cx - a.cx) - (a.w + b.w) / 2 // site gap along x
      const gb = Math.abs(b.cy - a.cy) - (a.h + b.h) / 2
      if (ga < 0 && gb < 0) continue // overlapping on the site (e.g. an incoming slab): not a gap to keep
      const na = neu.get(keys[i])
      const nb = neu.get(keys[j])
      if (ga >= gb) {
        const d = Math.abs(b.cx - a.cx)
        if (d > 1e-6) sx = Math.max(sx, ((na.w + nb.w) / 2 + Math.max(ga, 0)) / d)
      } else {
        const d = Math.abs(b.cy - a.cy)
        if (d > 1e-6) sy = Math.max(sy, ((na.h + nb.h) / 2 + Math.max(gb, 0)) / d)
      }
    }
  }
  // a tree's below-tag (ptrA, e.g. "root") hangs under its node, between that node and its children, as on the
  // site: the levels must stay far enough apart for the floored tag to fit there (otherwise the collision pass
  // would push it down past the children, under the wrong node)
  if (kind === 'tree') {
    for (const it of items) {
      if (it.t !== 'tag' || it.s.role !== 'ptrA') continue
      const ka = `node-${it.node}`
      if (!it.node || !old.has(ka)) continue
      const a = old.get(ka)
      const na = neu.get(ka)
      // the tag keeps its distance below the node (mapPoint); then its triangle and floored name
      const depth = it.y - (a.cy + a.h / 2) + 8 + 13 + (F - 12) * 0.78 + 0.3 * F + SAT_GAP
      const halfW = Math.max(textW(it.s.name, F) / 2, 8)
      const tx = it.x - a.cx // the site sets the tag off the node's centre (clear of its edges)
      for (const kb of keys) {
        const b = old.get(kb)
        const nb = neu.get(kb)
        const d = b.cy - a.cy
        if (kb === ka || d <= (a.h + b.h) / 2) continue
        if (Math.abs((b.cx - a.cx) * sx - tx) >= halfW + nb.w / 2 + SAT_GAP) continue
        sy = Math.max(sy, (na.h / 2 + depth + nb.h / 2) / d)
      }
    }
  }
  // an edge weight sits on its edge between the two nodes: the edge must leave room for it (one factor
  // for both axes, so the edge keeps its direction)
  for (const it of items) {
    if (it.t !== 'chipLabel' || !it.key.startsWith('w-')) continue
    const e = items.find((x) => x.key === `edge-${it.key.slice(2)}`)
    if (!e) continue
    const near = (x, y) => {
      let best = null
      let bd = Infinity
      for (const k of keys) {
        const g = old.get(k)
        const d = Math.hypot(g.cx - x, g.cy - y) - g.w / 2
        if (d < bd) [best, bd] = [k, d]
      }
      return best
    }
    const ka = near(e.n.x1, e.n.y1)
    const kb = near(e.n.x2, e.n.y2)
    if (!ka || !kb || ka === kb) continue
    const a = old.get(ka)
    const b = old.get(kb)
    const L0 = Math.hypot(b.cx - a.cx, b.cy - a.cy)
    if (L0 < 1e-6) continue
    const ux = Math.abs(b.cx - a.cx) / L0
    const uy = Math.abs(b.cy - a.cy) / L0
    const pc = neu.get(it.key)
    const along = (g) => g.w * ux + g.h * uy // extent of a box along the edge
    const siteFree = L0 - along(a) / 2 - along(b) / 2 - along(old.get(it.key))
    const need = (along(neu.get(ka)) + along(neu.get(kb))) / 2 + along(pc) + Math.max(0, siteFree)
    const f = need / L0
    sx = Math.max(sx, f)
    sy = Math.max(sy, f)
  }
  for (const [k, g] of neu) {
    g.cx = old.get(k).cx * sx
    g.cy = old.get(k).cy * sy
  }
  return { old, neu, sx, sy, container }
}

function deform(items, kind, F, L) {
  const { old, neu, sx, sy, col, container: planContainers = new Set() } = planFrames(items, kind, F, L)
  const changed = [...neu].some(([k, g]) => {
    const o = old.get(k)
    return Math.abs(o.cx - g.cx) > 1e-6 || Math.abs(o.cy - g.cy) > 1e-6 || Math.abs(o.w - g.w) > 1e-6 || Math.abs(o.h - g.h) > 1e-6
  })
  if (!changed && !col) return
  const frames = [...old.keys()]
  // the shape a point hangs off: nearest by distance outside the shape, then the smaller shape
  function anchorOf(x, y) {
    let best = null
    let bd = Infinity
    let ba = Infinity
    // a point hangs off the shape next to it rather than the container round both (a chain link's end
    // belongs to the next entry, not to the bucket); containers only catch points near nothing else
    for (const k of [...frames.filter((f) => !planContainers.has(f)), ...frames.filter((f) => planContainers.has(f))]) {
      if (old.get(k).pill) continue
      if (best !== null && planContainers.has(k) && bd <= ATTACH) break
      const b = geomBox(old.get(k))
      const d = Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1))
      const area = (b.x1 - b.x0) * (b.y1 - b.y0)
      if (d < bd - 1e-9 || (Math.abs(d - bd) < 1e-9 && area < ba)) {
        best = k
        bd = d
        ba = area
      }
    }
    return bd <= ATTACH ? best : null
  }
  function mapPoint(x, y, k = anchorOf(x, y)) {
    if (k === null) return [x * sx, y * sy]
    const o = old.get(k)
    const g = neu.get(k)
    const dx = x - o.cx
    const dy = y - o.cy
    if (o.circle) {
      const d = Math.hypot(dx, dy)
      if (d < 1e-9) return [g.cx, g.cy]
      const nd = d >= o.r ? g.r + (d - o.r) : (d * g.r) / o.r
      return [g.cx + (dx / d) * nd, g.cy + (dy / d) * nd]
    }
    const ax = (v, a, b) => (Math.abs(v) >= a / 2 ? Math.sign(v) * (b / 2 + Math.abs(v) - a / 2) : (v * b) / a)
    return [g.cx + ax(dx, o.w, g.w), g.cy + ax(dy, o.h, g.h)]
  }
  // points in n are local to their item's own offset (it.x, it.y: e.g. the note band shift of a picture), while
  // shapes are placed by theirs: map in the shapes' frame and come back
  const pt = (n, kx, ky, it = null) => {
    const ox = it ? it.x || 0 : 0
    const oy = it ? it.y || 0 : 0
    const [x, y] = mapPoint(n[kx] + ox, n[ky] + oy)
    n[kx] = x - ox
    n[ky] = y - oy
  }
  if (col) {
    // the call-stack column's own pieces follow the re-placed column
    for (const it of [...items]) {
      if (it.key === 'divider') {
        it.n = { ...it.n, x1: col.colX - col.colGap / 2, x2: col.colX - col.colGap / 2, y1: col.top, y2: col.floorY }
        it.skip = true
      } else if (it.key === 'floor') {
        it.n = { ...it.n, x1: col.colX - 4, x2: col.colX + col.colW + 4, y1: col.floorY, y2: col.floorY }
        it.skip = true
      } else if (it.key === 'stack-header') {
        it.x = col.colX + col.colW / 2
        it.y = col.colTop + F * 0.6 + 2
        it.s = { ...it.s, text: col.headerLines[0] }
        it.skip = true
        col.headerLines.slice(1).forEach((line, j) => {
          const { text: _first, ...look } = it.s
          const more = textItem(`stack-header-${j + 1}`, it.layer, it.x, it.y + (j + 1) * F * 1.2, line, it.n.fs, look)
          more.owner = it.owner
          more.skip = true
          more.i = it.i + 0.1 * (j + 1)
          items.push(more)
        })
      } else if (it.key === 'stack-empty') {
        it.x = col.colX + col.colW / 2
        it.y = col.floorY - 6 - col.boxH / 2
        it.skip = true
      }
    }
  }
  for (const it of items) {
    if (it.skip) {
      delete it.skip
      continue
    }
    switch (it.t) {
      case 'frame': {
        const g = neu.get(it.key)
        const n = { ...it.n }
        if (n.r !== undefined) {
          n.r = g.r
          it.x = g.cx
          it.y = g.cy
        } else {
          n.w = g.w
          n.h = g.h
          it.x = it.center ? g.cx : g.cx - g.w / 2
          it.y = it.center ? g.cy : g.cy - g.h / 2
        }
        it.n = n
        break
      }
      case 'chipLabel': {
        const g = neu.get(it.key)
        it.x = g.cx
        it.y = g.cy
        break
      }
      case 'arrow':
      case 'line': {
        const n = { ...it.n }
        pt(n, 'x1', 'y1', it)
        pt(n, 'x2', 'y2', it)
        it.n = n
        break
      }
      case 'tedge': {
        const n = { ...it.n }
        const mx = (n.x1 + n.x2) / 2
        const my = (n.y1 + n.y2) / 2
        pt(n, 'x1', 'y1', it)
        pt(n, 'x2', 'y2', it)
        n.lx = (n.x1 + n.x2) / 2 + (n.lx - mx)
        n.ly = (n.y1 + n.y2) / 2 + (n.ly - my)
        it.n = n
        break
      }
      case 'window': {
        const n = { ...it.n }
        const midY = n.washY + n.washH / 2
        const ox = it.x || 0
        const oy = it.y || 0
        const m = (x, y) => {
          const [a, b] = mapPoint(x + ox, y + oy)
          return [a - ox, b - oy]
        }
        const [x1] = m(n.x1, midY)
        const [x2] = m(n.x2, midY)
        const [, wy0] = m((n.x1 + n.x2) / 2, n.washY)
        const [, wy1] = m((n.x1 + n.x2) / 2, n.washY + n.washH)
        const [, y] = m((n.x1 + n.x2) / 2, n.y)
        Object.assign(n, { x1, x2, y, washY: wy0, washH: wy1 - wy0 })
        it.n = n
        break
      }
      case 'note': {
        const n = { ...it.n }
        const [x0, y0] = mapPoint(n.x0, n.y0, anchorOf(n.tx, n.ty))
        const [tx, ty] = mapPoint(n.tx, n.ty)
        Object.assign(n, { x0, y0, tx, ty })
        it.n = n
        break
      }
      case 'container': {
        const n = { ...it.n }
        const ox = it.x || 0
        const oy = it.y || 0
        const [left, top] = mapPoint(n.left + ox, n.top + oy).map((v, i) => v - (i ? oy : ox))
        const [right, floor] = mapPoint(n.right + ox, n.floor + oy).map((v, i) => v - (i ? oy : ox))
        Object.assign(n, { left, top, right, floor })
        it.n = n
        break
      }
      case 'rring': {
        const k = anchorOf(it.x + it.n.w / 2, it.y + it.n.h / 2)
        if (k !== null) {
          const g = neu.get(k)
          it.x = g.cx - g.w / 2
          it.y = g.cy - g.h / 2
          it.n = { ...it.n, w: g.w, h: g.h }
        }
        break
      }
      case 'ring':
      case 'sketchCircle': {
        const k = anchorOf(it.x, it.y)
        if (k !== null) {
          const o = old.get(k)
          const g = neu.get(k)
          it.n = { ...it.n, r: it.n.r + (g.w - o.w) / 2 }
          it.x = g.cx
          it.y = g.cy
        } else [it.x, it.y] = [it.x * sx, it.y * sy]
        break
      }
      case 'tag': {
        // a tag hangs off the shape under its x (its anchor point is the shape's top / bottom edge)
        const k = anchorOf(it.x, it.y)
        ;[it.x, it.y] = mapPoint(it.x, it.y, k)
        if (k !== null && it.n.cw !== undefined) {
          const o = old.get(k)
          const g = neu.get(k)
          it.n = { ...it.n, cw: g.w, ch: g.h }
          if (it.n.ry !== undefined) it.n.ry = g.cy - g.h / 2 - 3 - it.y
          void o
        }
        break
      }
      case 'paper':
        break
      default:
        ;[it.x, it.y] = mapPoint(it.x, it.y)
    }
  }
}

const SAT_GAP = 3 // layout px kept between a moved label and what it cleared

/** Boxes an item draws (leaf-local layout px). `aux` adds the boxes that overlap their anchor on purpose. */
function itemBoxes(it, floor, aux = false) {
  const prev = REC
  REC = { tf: { x: 0, y: 0, s: 1 }, boxes: [], aux }
  try {
    renderStates(staticItems([it]), { pfx: 'b', k: 1, texts: null, floor })
    return REC.boxes
  } finally {
    REC = prev
  }
}
const unionBox = (bs) =>
  bs.length ? bs.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), y0: Math.min(u.y0, b.y0), x1: Math.max(u.x1, b.x1), y1: Math.max(u.y1, b.y1) })) : null
const hit = (a, b, g) => a.x0 < b.x1 + g && a.x1 > b.x0 - g && a.y0 < b.y1 + g && a.y1 > b.y0 - g
const SOLID = new Set(['frame', 'text', 'tag', 'chipLabel', 'flag', 'container', 'topTag', 'hashing', 'note'])

function moveItem(it, dx, dy) {
  if (it.t === 'note') {
    it.n = { ...it.n, x0: it.n.x0 + dx, y0: it.n.y0 + dy }
  } else if (it.t === 'window') {
    it.n = { ...it.n, y: it.n.y + dy }
  } else if (it.t === 'tag' && it.n.ry !== undefined) {
    it.x += dx
    it.y += dy
    it.n = { ...it.n, ry: it.n.ry - dy }
  } else {
    it.x += dx
    it.y += dy
  }
  it.moved = { dx: (it.moved?.dx || 0) + dx, dy: (it.moved?.dy || 0) + dy }
}

function relax(items, floor) {
  const fixed = []
  for (const it of items) {
    if (it.sat || !SOLID.has(it.t)) continue
    const bs = itemBoxes(it, floor)
    if (bs.length) fixed.push(...bs)
  }
  const sats = items
    .filter((it) => it.sat)
    .map((it, i) => ({ it, i }))
    .sort((a, b) => a.it.sat.prio - b.it.sat.prio || (a.it.sat.rank || 0) - (b.it.sat.rank || 0) || a.i - b.i)
  const placed = []
  for (const { it } of sats) {
    const { dx, dy } = it.sat
    for (let guard = 0; guard < 80; guard++) {
      const box = unionBox(itemBoxes(it, floor))
      if (!box) break
      const other = fixed.find((b) => hit(box, b, SAT_GAP)) || placed.find((b) => hit(box, b, SAT_GAP))
      if (!other) break
      // exact slide for axis-aligned directions, small steps otherwise
      let step = 2
      if (dx === 0 && dy > 0) step = other.y1 + SAT_GAP - box.y0 + 0.01
      else if (dx === 0 && dy < 0) step = box.y1 - (other.y0 - SAT_GAP) + 0.01
      else if (dy === 0 && dx > 0) step = other.x1 + SAT_GAP - box.x0 + 0.01
      else if (dy === 0 && dx < 0) step = box.x1 - (other.x0 - SAT_GAP) + 0.01
      moveItem(it, dx * step, dy * step)
    }
    const bs = itemBoxes(it, floor)
    placed.push(...bs)
  }
}

/**
 * The config a composite's part i draws with: extra notes (picture callouts) go to the part that owns each
 * target, exactly as CompositeScene does (layout.ts assignNotesToParts), not to every part.
 */
function partCfg(cfg, scene, i) {
  if (!cfg.notes || !cfg.notes.length) return cfg
  if (!cfg.partNotes || cfg.partNotes.scene !== scene) cfg.partNotes = { scene, list: G.assignNotesToParts(scene.parts, cfg.notes, cfg.density) }
  return { ...cfg, notes: cfg.partNotes.list[i] || [] }
}

/** One leaf scene (SceneFrame): paper, the layout shifted by the note band, then notes. */
function leafPicture(scene, cfg) {
  const L = G.layoutScene(scene, cfg.density)
  const notes = [...(scene.annotations || []), ...(cfg.notes || [])]
  const plan = G.planNotes(scene, L, notes, cfg.density, { minTopRows: cfg.floor ? 0 : cfg.minNoteRows })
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
        { x0: nt.x, y0: nt.y, tx: nt.tip ? nt.tip.x : 0, ty: nt.tip ? nt.tip.y : 0, fs: plan.fontSize, ns: cfg.noteScale || 1 },
        {},
        {},
        { text: nt.text, align: nt.align, tip: nt.tip ? 1 : 0 },
        { xfade: true, sat: nt.tip ? { dx: 0, dy: nt.tip.y > nt.y ? -1 : 1, prio: 3 } : undefined },
      ),
    )
  items.forEach((it, i) => (it.i = i))
  if (cfg.floor) {
    deform(items, scene.kind, cfg.floor, L)
    relax(items, cfg.floor)
  }
  return { kind: scene.kind, w: W, h: H, items, layout: L, plan, floor: cfg.floor || 0 }
}

/** Content box of a leaf picture (leaf-local layout px), from what it draws. */
function leafBounds(p) {
  const prev = REC
  REC = { tf: { x: 0, y: 0, s: 1 }, boxes: [], aux: true }
  try {
    renderStates(staticItems(p.items.filter((it) => it.t !== 'paper')), { pfx: 'b', k: 1, texts: null, floor: p.floor })
    return unionBox(REC.boxes) || { x0: 0, y0: 0, x1: p.w, y1: p.h }
  } finally {
    REC = prev
  }
}

/** Greedy word wrap at an estimated width (sans advance), for part titles raised to the floor. */
function wrapWords(text, fs, maxW) {
  const words = String(text).split(/\s+/).filter(Boolean)
  const lines = []
  let cur = ''
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (cur && textW(next, fs, SANS) > maxW) {
      lines.push(cur)
      cur = w
    } else cur = next
  }
  if (cur) lines.push(cur)
  return lines.length ? lines : ['']
}

/**
 * Mirrors CompositeScene.tsx: parts in a column (stretched figures, svg centred, caption on the left)
 * or a wrapping row (flex 1 1 280px). `cfg.width` is the container width in layout px; by default the
 * natural width (column: the widest part; row: all parts side by side, no shrinking).
 * With a text floor, part titles are raised to it, wrap at the width of what the parts draw, and sit at
 * the left edge of their part's drawing (the site's left edge is the Stage's, which the film crops away).
 */
function picture(scene, cfg) {
  if (scene.kind !== 'composite') {
    const p = leafPicture(scene, cfg)
    return { w: p.w, h: p.h, groups: [{ id: `0:${scene.kind}`, ox: 0, oy: 0, k: 1, pic: p }], top: [], floor: p.floor }
  }
  if (cfg.floor && cfg.track) return packedComposite(scene, cfg)
  const gap = cfg.density === 'compact' ? 12 : 20
  const parts = scene.parts.map((part, i) => leafPicture(part.scene, partCfg(cfg, scene, i)))
  const floor = cfg.floor || 0
  const capFs = Math.max(CAPTION_FS, floor)
  const pb = floor ? parts.map(leafBounds) : null
  const wrapAt = floor ? Math.max(capFs * 12, ...pb.map((b) => b.x1 - b.x0)) : Infinity
  const titleLines = scene.parts.map((part) => (part.title ? (floor ? wrapWords(part.title, capFs, wrapAt) : [part.title]) : []))
  const lineH = floor ? capFs * 1.3 : CAPTION_H
  const groups = []
  const top = []
  const capH = (i) => (titleLines[i].length ? titleLines[i].length * lineH + CAPTION_GAP : 0)
  // a part keeps its site layout box, grown by whatever the floored labels push past it (never shrunk,
  // so parts do not jump when a tag comes and goes inside the site's own lanes)
  const dropTop = (i) => (floor ? Math.min(0, pb[i].y0) : 0)
  const partH = (i, p) => (floor ? Math.max(p.h, pb[i].y1) : p.h) - dropTop(i)
  const caption = (i, x, y, ox) => {
    if (!titleLines[i].length) return
    const cx = floor ? ox + pb[i].x0 : x
    titleLines[i].forEach((line, j) =>
      top.push(
        textItem(`title-${i}-${j}`, 0, cx, y + 13.75 + (capFs - CAPTION_FS) * 0.78 + j * lineH, line, CAPTION_FS, {
          fill: S.ink2,
          font: SANS,
          weight: 500,
          ls: '0.13px',
          what: 'part title',
        }),
      ),
    )
  }
  let W
  let H = 0
  if (scene.layout === 'column') {
    W = cfg.width ?? Math.max(1, ...parts.map((p) => p.w))
    let y = 0
    parts.forEach((p, i) => {
      if (i > 0) y += gap
      const k = Math.min(1, W / p.w)
      const ox = (W - p.w * k) / 2
      caption(i, 0, y, ox)
      y += capH(i)
      const d = dropTop(i)
      groups.push({ id: `${i}:${p.kind}`, ox, oy: y - d * k, k, pic: p })
      y += partH(i, p) * k
    })
    H = y
  } else if (cfg.width === undefined) {
    let x = 0
    parts.forEach((p, i) => {
      if (i > 0) x += gap
      caption(i, x, 0, x)
      const d = dropTop(i)
      groups.push({ id: `${i}:${p.kind}`, ox: x, oy: capH(i) - d, k: 1, pic: p })
      H = Math.max(H, capH(i) + partH(i, p))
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
      let lineH2 = 0
      line.forEach((p, j) => {
        const idx = i + j
        const fx = j * (partW + gap)
        const k = Math.min(1, partW / p.w)
        const ox = fx + (partW - p.w * k) / 2
        caption(idx, fx, y, ox)
        const d = dropTop(idx)
        groups.push({ id: `${idx}:${p.kind}`, ox, oy: y + capH(idx) - d * k, k, pic: p })
        lineH2 = Math.max(lineH2, capH(idx) + partH(idx, p) * k)
      })
      y += lineH2
      if (i + perLine < parts.length) y += gap
    }
    H = y
  }
  top.forEach((it, i) => (it.i = i))
  return { w: W, h: H, groups, top, floor }
}


/**
 * Film composite (text floor on, track known): each part is cropped to what it draws over the whole track
 * (one stable box per part, so parts never jump between frames), and the parts are packed in whichever of
 * three arrangements lets the track fill the panel best: the site's column, the site's row, or the first
 * part beside a column of the rest. Ties keep the scene's own layout. Captions sit above their part, at
 * its left edge, raised to the floor and wrapped at the part's width.
 */
function trackParts(cfg) {
  const key = cfg.floor
  if (cfg.trackParts && cfg.trackParts.floor === key) return cfg.trackParts
  const capFs = Math.max(CAPTION_FS, cfg.floor)
  const lineH = capFs * 1.3
  const boxes = []
  const titles = []
  for (const sc of cfg.track) {
    if (!sc || sc.kind !== 'composite') continue
    sc.parts.forEach((part, i) => {
      const b = leafBounds(leafPicture(part.scene, partCfg(cfg, sc, i)))
      const id = `${i}:${part.scene.kind}`
      const u = boxes[i] && boxes[i].id === id ? boxes[i] : null
      boxes[i] = u ? { id, x0: Math.min(u.x0, b.x0), y0: Math.min(u.y0, b.y0), x1: Math.max(u.x1, b.x1), y1: Math.max(u.y1, b.y1) } : { id, ...b }
      if (part.title) titles[i] = part.title
    })
  }
  const lines = boxes.map((b, i) => (titles[i] ? wrapWords(titles[i], capFs, Math.max(capFs * 10, b.x1 - b.x0)) : []))
  cfg.trackParts = { floor: key, boxes, lines, titles, capFs, lineH }
  return cfg.trackParts
}

function arrange(sizes, how, gap) {
  // sizes: [{w, h}] (caption included); returns slots [{x, y}] and the whole {W, H}
  const slots = []
  let W = 0
  let H = 0
  if (how === 'row') {
    let x = 0
    sizes.forEach((z, i) => {
      if (i) x += gap
      slots.push({ x, y: 0 })
      x += z.w
      H = Math.max(H, z.h)
    })
    W = x
  } else if (how === 'split') {
    const right = sizes.slice(1)
    const rw = Math.max(0, ...right.map((z) => z.w))
    const rh = right.reduce((a, z) => a + z.h, 0) + gap * Math.max(0, right.length - 1)
    H = Math.max(sizes[0].h, rh)
    slots.push({ x: 0, y: (H - sizes[0].h) / 2 })
    let y = (H - rh) / 2
    right.forEach((z) => {
      slots.push({ x: sizes[0].w + gap + (rw - z.w) / 2, y })
      y += z.h + gap
    })
    W = sizes[0].w + gap + rw
  } else {
    W = Math.max(0, ...sizes.map((z) => z.w))
    let y = 0
    sizes.forEach((z, i) => {
      if (i) y += gap
      slots.push({ x: (W - z.w) / 2, y })
      y += z.h
    })
    H = y
  }
  return { slots, W, H }
}

function packedComposite(scene, cfg) {
  const gap = (cfg.density === 'compact' ? 12 : 20) * 1.5
  const tp = trackParts(cfg)
  const parts = scene.parts.map((part, i) => leafPicture(part.scene, partCfg(cfg, scene, i)))
  const boxes = parts.map((p, i) => (tp.boxes[i] && tp.boxes[i].id === `${i}:${p.kind}` ? tp.boxes[i] : { id: `${i}:${p.kind}`, ...leafBounds(p) }))
  // titles wrap at their part's width; in a column nothing sits beside a part, so they may run the column's width
  const colW = Math.max(0, ...boxes.map((b) => b.x1 - b.x0))
  // (a part is centred in the column: its title has from the part's left edge to the column's right edge)
  const colLines = boxes.map((b, i) => (tp.titles[i] ? wrapWords(tp.titles[i], tp.capFs, Math.max(tp.capFs * 10, (colW + b.x1 - b.x0) / 2)) : []))
  const capOf = (lines) => (i) => ((lines[i] || []).length ? lines[i].length * tp.lineH + CAPTION_GAP : 0)
  const sizesFor = (lines) => boxes.map((b, i) => ({ w: b.x1 - b.x0, h: b.y1 - b.y0 + capOf(lines)(i) }))
  const own = scene.layout === 'row' ? 'row' : 'column'
  const options = [own, own === 'row' ? 'column' : 'row', ...(boxes.length > 2 ? ['split'] : [])]
  const aspect = cfg.aspect || 1.6
  let best = null
  for (const how of options) {
    const lines = how === 'column' ? colLines : tp.lines
    const a = arrange(sizesFor(lines), how, gap)
    const score = Math.min(aspect / Math.max(1, a.W), 1 / Math.max(1, a.H))
    // the scene's own arrangement (the site's) wins unless another fills the panel clearly better
    if (!best || score > best.score * (best.how === own ? 1.15 : 1.02)) best = { ...a, how, score, lines }
  }
  const lines = best.lines
  const capH = capOf(lines)
  const groups = []
  const top = []
  parts.forEach((p, i) => {
    const b = boxes[i]
    const sl = best.slots[i]
    groups.push({ id: `${i}:${p.kind}`, ox: sl.x - b.x0, oy: sl.y + capH(i) - b.y0, k: 1, pic: p })
    // the title sits over the left edge of what this frame draws (a list that grows from the middle of its
    // track box would otherwise leave its title far away); it slides with the part from frame to frame
    const capX = (lines[i] || []).length ? sl.x + Math.max(0, leafBounds(p).x0 - b.x0) : sl.x
    ;(lines[i] || []).forEach((line, j) =>
      top.push(
        textItem(`title-${i}-${j}`, 0, capX, sl.y + 13.75 + (tp.capFs - CAPTION_FS) * 0.78 + j * tp.lineH, line, CAPTION_FS, {
          fill: S.ink2,
          font: SANS,
          weight: 500,
          ls: '0.13px',
          what: 'part title',
        }),
      ),
    )
  })
  top.forEach((it, i) => (it.i = i))
  return { w: best.W, h: best.H, groups, top, floor: cfg.floor, arrangement: best.how }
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
    const inner = withTf(r.x || 0, r.y || 0, 1, () => RENDER[r.t](r, ctx))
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
 *   notes        extra notes drawn as the site's picture draws its callouts ([{target, text}], planNotes;
 *                a composite hands each to the part that owns its target).
 *   noteScale    those notes' size over the text floor (e.g. 1.4: a 32 px floor gives ~45 px Caveat).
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
    noteScale: opts.noteScale,
    noteP: null,
    floor: Math.max(0, opts.textFloor ?? 0),
  }
  const moveSeconds = opts.moveSeconds ?? 0.6
  const tm = { fast: Math.min(1, 0.16 / moveSeconds), flash: Math.min(1, 0.3 / moveSeconds) }
  const pfx = opts.idPrefix ?? `fs${++STAGE_COUNT}`
  // one picture cache per text floor (fit.js tries a few floors while it converges)
  const caches = new Map()
  const pic = (scene) => {
    let cache = caches.get(cfg.floor)
    if (!cache) caches.set(cfg.floor, (cache = new WeakMap()))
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
    const ctxFor = (k) => ({ pfx, k: scale * k, texts, floor: B.floor / k, noteP: cfg.noteP })
    const rise = 12 / scale
    // groups (composite parts) by index + kind; unmatched groups cross-fade
    const aG = new Map(A.groups.map((g) => [g.id, g]))
    const bIds = new Set()
    const wrap = (g, fn, o = 1) => {
      const inner = withTf(g.ox, g.oy, g.k, fn)
      const t = `translate(${num(g.ox)} ${num(g.oy)})${g.k !== 1 ? ` scale(${num(g.k)})` : ''}`
      return `<g transform="${t}"${o < 0.999 ? ` opacity="${num(o)}"` : ''}>${inner}</g>`
    }
    for (const gb of B.groups) {
      bIds.add(gb.id)
      const ga = aG.get(gb.id)
      if (same || (ga && ga === gb)) {
        body += wrap(gb, () => renderStates(staticItems(gb.pic.items), ctxFor(gb.k)))
      } else if (ga) {
        const g = { ox: lerp(ga.ox, gb.ox, ePos), oy: lerp(ga.oy, gb.oy, ePos), k: lerp(ga.k, gb.k, ePos) }
        body += wrap(g, () => renderStates(blendItems(ga.pic.items, gb.pic.items, p, tm, rise / g.k), ctxFor(g.k)))
      } else if (eFast > 0) {
        body += wrap(gb, () => renderStates(staticItems(gb.pic.items), ctxFor(gb.k)), eFast)
      }
    }
    if (!same)
      for (const ga of A.groups) if (!bIds.has(ga.id) && eFast < 1) body += wrap(ga, () => renderStates(staticItems(ga.pic.items), ctxFor(ga.k)), 1 - eFast)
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

  /** Tight box of everything this scene draws, in svg px: { x0, y0, x1, y1 } (may lie outside size()). */
  function bounds(scene) {
    const prev = REC
    REC = { tf: { x: 0, y: 0, s: scale }, boxes: [], aux: true }
    try {
      render(scene, scene, 1)
      return unionBox(REC.boxes) || { x0: 0, y0: 0, x1: size(scene).w, y1: size(scene).h }
    } finally {
      REC = prev
    }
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
      let b = { x: info.box.x, y: info.box.y + g.pic.plan.top, w: info.box.w, h: info.box.h }
      // labels the floor enlarged or the collision pass moved: use what is drawn
      const pm = /^ptr:(.+)$/.exec(t)
      const own = pm ? g.pic.items.find((it) => it.key === `ptr-${pm[1]}`) : t === 'window' ? g.pic.items.find((it) => it.key === 'window') : null
      if (own && g.pic.floor) {
        const u = unionBox(itemBoxes(own, g.pic.floor, t === 'window'))
        if (u) {
          const v = t === 'window' ? { x0: Math.min(u.x0, b.x), y0: Math.min(u.y0, b.y), x1: Math.max(u.x1, b.x + b.w), y1: Math.max(u.y1, b.y + b.h) } : u
          b = { x: v.x0, y: v.y0, w: v.x1 - v.x0, h: v.y1 - v.y0 }
        }
      }
      const k = g.k * scale
      return { x: (g.ox + b.x * g.k) * scale, y: (g.oy + b.y * g.k) * scale, w: b.w * k, h: b.h * k }
    }
    return null
  }

  /** Every text drawn for this scene, with its size in svg px: [{ text, px, exempt, what }]. */
  function texts(scene) {
    return render(scene, scene, 1, { audit: true }).texts
  }

  /** Sets the text floor in layout px (0 = the site's own sizes). fit.js sets it from the final scale. */
  function setTextFloor(px) {
    cfg.floor = Math.max(0, Number(px) || 0)
  }

  /**
   * Tells the stage every scene of the track and the panel's aspect (w / h), so composite parts get one
   * stable box over the track and the arrangement that fills the panel best. fit.js calls it.
   */
  function setTrack(scenes, o = {}) {
    cfg.track = Array.isArray(scenes) ? scenes : null
    cfg.aspect = o.aspect
    cfg.trackParts = null
    caches.clear()
  }

  /** Write-on progress of the extra notes (fn: note text -> 0..1; null = all written). Layout never changes. */
  function setNoteProgress(fn) {
    cfg.noteP = typeof fn === 'function' ? fn : null
  }

  return {
    draw,
    size,
    setNoteProgress,
    bounds,
    target,
    texts,
    render,
    setTextFloor,
    setTrack,
    get textFloor() {
      return cfg.floor
    },
    scale,
    density,
  }
}
