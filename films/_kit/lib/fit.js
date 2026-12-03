// Where a track's scenes sit in the stage panel: one fixed box, scale and text floor for every frame of the
// track, so cells never jump between frames. Shared by the browser runtime and build-film.mjs (text audit).
//
// The box is what the scenes actually draw (film-stage bounds(): cells, labels, tags, notes), not the site's
// layout box, so empty paper is cropped away and the scene gets as much of the panel as it can use.
//
// Text floor: every stage text must be ≥ minText (32) px on the 1920×1080 canvas. The scale depends on the
// box, and the box depends on how big the labels are, so the two are solved together: start from the scale
// the site's own sizes allow, set the floor that scale needs (minText / canvas-px-per-layout-px), measure the
// grown box, and repeat until the scale the box allows is at least the scale the floor was set for. Text then
// renders at minText × fit / fitUsed ≥ minText. Pure layout arithmetic, no DOM: the runtime and the audit
// get the same answer.

import { LAYOUT, costHeight, predictBox, predictHeight, sidePlan, stripPlan, wideLayout } from '../chrome.js'

export const PANEL_PAD = 40
/** Panel height kept clear under the scene (predict card / cost bar sit there). */
export const PANEL_FOOT = 150
/** Largest zoom over the site's 2× (a small scene is not blown up past this). */
export const FIT_MAX = 1
export const MIN_STAGE_TEXT = 32
/** Smallest zoom a stage is tried at (0.12 of the 2× stage: a cell a quarter of the site's). */
export const FIT_MIN = 0.12

function measure(st, scenes, avail, fitMax = FIT_MAX) {
  let w = 1
  let h = 1
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  const seen = new Set()
  for (const sc of scenes) {
    if (!sc || seen.has(sc)) continue
    seen.add(sc)
    const s = st.size(sc)
    w = Math.max(w, s.w)
    h = Math.max(h, s.h)
    const b = st.bounds ? st.bounds(sc) : { x0: 0, y0: 0, x1: s.w, y1: s.h }
    x0 = Math.min(x0, b.x0)
    y0 = Math.min(y0, b.y0)
    x1 = Math.max(x1, b.x1)
    y1 = Math.max(y1, b.y1)
  }
  if (!Number.isFinite(x0)) ({ x0, y0, x1, y1 } = { x0: 0, y0: 0, x1: w, y1: h })
  // a little breathing room around the drawing, in svg px
  const m = 12
  x0 -= m
  x1 += m
  y0 -= m
  y1 += m
  const fit = Math.min(fitMax, avail.w / Math.max(1, x1 - x0), avail.h / Math.max(1, y1 - y0))
  return { w, h, x0, x1, y0, y1, fit }
}

/**
 * @param st a film-stage instance (its text floor is set here); @param scenes every scene of the track;
 * @param panel {w, h}; @param opts {minText, pad, foot, fitMax} (pad: margin round the scene; foot: band kept clear under it)
 * @returns {w, h, x0, x1, y0, y1, fit, floor}: the svg box (max over frames), the drawn range, the scale,
 *          and the text floor (layout px) the stage now renders with.
 */
export function stageFit(st, scenes, panel, opts = {}) {
  const minText = opts.minText ?? MIN_STAGE_TEXT
  const pad = opts.pad ?? PANEL_PAD
  const foot = opts.foot ?? PANEL_FOOT
  const fitMax = opts.fitMax ?? FIT_MAX
  const avail = { w: panel.w - 2 * pad, h: panel.h - pad - foot }
  if (typeof st.setTextFloor !== 'function') return { ...measure(st, scenes, avail, fitMax), floor: 0 }
  if (typeof st.setTrack === 'function') st.setTrack(scenes, { aspect: avail.w / avail.h })
  const at = (fit) => {
    st.setTextFloor(minText / (st.scale * fit))
    return measure(st, scenes, avail, fitMax)
  }
  // 1. walk down from the largest zoom until the box the floor needs fits the panel at that scale
  let used = fitMax
  let m = at(used)
  let ok = m.fit >= used - 1e-9
  for (let i = 0; i < 24 && !ok; i++) {
    // aim a little under, so the next floor's growth is already paid for; below FIT_MIN the scene is too
    // dense for this panel (and a floor that large only makes the layout slower to grow)
    used = Math.max(FIT_MIN, m.fit * 0.99)
    m = at(used)
    ok = m.fit >= used - 1e-9
    if (!ok && used <= FIT_MIN) break
  }
  if (ok) {
    // 2. the walk can overshoot (a composite may switch arrangement): bisect for the largest scale that
    //    still seats its own floor, so text lands at (or just over) the minimum, not far above it
    let lo = used
    let hi = fitMax
    for (let i = 0; i < 12 && hi - lo > 1e-3 * hi; i++) {
      const mid = (lo + hi) / 2
      const mm = at(mid)
      if (mm.fit >= mid - 1e-9) lo = mid
      else hi = mid
    }
    used = lo
    m = at(used)
  }
  // ok = false: the scene cannot seat its text at minText inside this panel (too dense); the audit fails it
  return { ...m, floor: st.textFloor, ok, fitUsed: used, aspect: avail.w / avail.h }
}

// ---------------------------------------------------------------- choosing the stage layout of a track

/** Wide stage: margin round the scene, and the band kept under it (the strip below has its own space). */
export const WIDE_PAD = 20
export const WIDE_FOOT = 16
/** A track whose scene only seats its 32 px text below this zoom in the panel tries the wide stage. */
export const WIDE_BELOW = 0.4
/** ...and takes it when the wide stage draws it at least this much larger. */
export const WIDE_GAIN = 1.5

/** Scene placement inside a panel for a fit (no drift): canvas = panel + o + s·p. */
export function placeIn(f, panel, pad = PANEL_PAD, foot = PANEL_FOOT) {
  const s = f.fit
  return { s, ox: panel.w / 2 - (s * (f.x0 + f.x1)) / 2, oy: pad / 2 + (panel.h - foot) / 2 - (s * (f.y0 + f.y1)) / 2 }
}

/** The predict card's box for a layout (panel: across the panel's foot; wide: over the strip, bottoms aligned). */
export function cardBox(layout) {
  if (layout.strip) return { x: layout.strip.x, w: layout.strip.w, bottom: layout.strip.y + layout.strip.h }
  return predictBox(layout.panel)
}

/** Estimated height of a card in layout L: a predict card ({prompt, options}) or a cost card ({time, space}). */
export function cardHeight(L, q) {
  if (q.prompt !== undefined) return predictHeight(q.prompt, q.options || [], cardBox(L).w)
  return costHeight(q.time, q.space, cardBox(L).w)
}

/**
 * The cards a stage track shows under its scene, each with the frames on screen while it shows: predict cards
 * (their predict frame) and stage cost cards (every frame shown between the cost cue and the beat's end).
 * @returns [{t0, t1, frames: [n], card}]
 */
export function trackCards(plan, k) {
  const out = []
  for (const q of plan.predicts || []) if (q.track === k) out.push({ t0: q.t0, t1: q.t1, frames: [q.frame], card: q })
  const ev = (plan.frameEvents && plan.frameEvents[k]) || []
  for (const c of plan.costs || []) {
    if (c.page) continue
    const seg = (plan.segments || []).find((s) => s.type === 'stage' && s.track === k && c.t0 >= s.t0 && c.t0 < s.t1)
    if (!seg) continue
    let cur = ev.length ? ev[0].frame : 0
    for (const e of ev) if (e.t <= c.t0 + 1e-9) cur = e.frame
    const frames = [cur, ...ev.filter((e) => e.t > c.t0 && e.t <= c.t1).map((e) => e.frame)]
    out.push({ t0: c.t0, t1: c.t1, frames, card: c })
  }
  return out
}

/**
 * The camera lift that keeps a predict card off the scene: how far (canvas px, negative = up) the scene rises
 * while the card shows, so the lowest thing the predict frame draws clears the card's top. The scene never
 * shrinks (its text stays at the floor); `short` > 0 means it cannot rise that far (the caller grows the band).
 * @returns null when the card already clears the scene, else {dy, short}
 */
export function predictLift(st, f, L, scenes, cardH) {
  const pl = placeIn(f, L.panel, L.pad, L.foot)
  const bs = [scenes].flat().map((sc) => st.bounds(sc))
  const cy = L.panel.y + L.pad / 2 + (L.panel.h - L.foot) / 2
  const drift = (y) => cy + (y - cy) * 1.015 // the run's slow 1.5% zoom about the centre
  const top = drift(L.panel.y + pl.oy + pl.s * Math.min(...bs.map((b) => b.y0)))
  const bottom = drift(L.panel.y + pl.oy + pl.s * Math.max(...bs.map((b) => b.y1)))
  const cardTop = cardBox(L).bottom - cardH
  const need = bottom + 16 - cardTop
  if (need <= 0) return null
  const room = Math.max(0, top - (L.panel.y + 12))
  return { dy: -Math.min(need, room), short: Math.max(0, need - room) }
}

/**
 * Where a track's stage goes, decided once per track from layout code and text estimates (pure, so the
 * runtime and the build agree):
 *  - 'panel': the 62% scene panel with the rule rail and "what it remembers" beside it;
 *  - 'wide': the scene across the full safe width, the rules and variables in a strip beneath it. Taken when
 *    the scene cannot seat its 32 px text in the panel, or seats it only at a small zoom (< WIDE_BELOW) and the
 *    wide stage draws it WIDE_GAIN× larger, or when the rules and variables do not fit the side column.
 * A predict or cost card never covers the scene: the camera lifts it while the card shows (predictLift); the
 * band under the scene grows only when the scene is too tall to rise far enough.
 * Leaves `st` set up (text floor, track) for the chosen layout.
 * @param track {frames: [{scene, vars}], anchors, vars}; @param o {cards: trackCards(plan, k)}
 * @returns {layout: 'panel'|'wide', panel, strip|null, pad, foot, side|null, ...stageFit result}
 */
export function planStage(st, track, o = {}) {
  const scenes = track.frames.map((f) => f.scene)
  const framesVars = track.frames.map((f) => f.vars)
  const cards = (o.cards || []).filter((c) => c.frames.every((n) => scenes[n]))
  // one fit per geometry; a repeat restores the stage's state (track, floor) instead of searching again
  const memo = new Map()
  const restore = (f) => {
    if (typeof st.setTrack === 'function') st.setTrack(scenes, { aspect: f.aspect })
    if (typeof st.setTextFloor === 'function') st.setTextFloor(f.floor)
  }
  const fitOf = (L) => {
    const key = `${L.panel.w}x${L.panel.h}|${L.pad}|${L.foot}`
    const hit = memo.get(key)
    if (hit) { restore(hit); return hit }
    const f = stageFit(st, scenes, L.panel, L)
    memo.set(key, f)
    return f
  }
  const base = (kind) => {
    if (kind === 'wide') {
      const sp = stripPlan(track.anchors, track.vars, framesVars)
      return { ...wideLayout(sp.h), pad: WIDE_PAD, foot: WIDE_FOOT, layout: 'wide' }
    }
    return { panel: LAYOUT.panel, strip: null, pad: PANEL_PAD, foot: PANEL_FOOT, layout: 'panel' }
  }
  /**
   * Room for the predict card: during a pause the camera lifts the scene (predictLift) so the card covers
   * none of it. Only when the scene is too tall to rise far enough does the band under it grow (smaller zoom).
   */
  const withCard = (L) => {
    let f = fitOf(L)
    if (!f.ok || !cards.length) return { ...L, f }
    for (let i = 0; i < 3; i++) {
      const excess = Math.max(0, ...cards.map((c) => {
        const lf = predictLift(st, f, L, c.frames.map((n) => scenes[n]), cardHeight(L, c.card))
        return lf ? lf.short : 0
      }))
      if (excess <= 0) break
      L = { ...L, foot: Math.ceil(L.foot + excess + 8) }
      f = fitOf(L)
      if (!f.ok) break
    }
    return { ...L, f }
  }
  // 1. panel or wide, from how the scene alone fits each
  const P0 = base('panel')
  const W0 = base('wide')
  const fp = fitOf(P0)
  let kind = 'panel'
  // a rule rail and variables that cannot share the side column (even with one-line rules and short rows)
  // go to the wide stage's strip, which lays them out in rows
  const sideFits = sidePlan(track.anchors, track.vars, framesVars).fits
  if (!sideFits) kind = fitOf(W0).ok ? 'wide' : 'panel'
  else if (!fp.ok || fp.fit < WIDE_BELOW) {
    const fw = fitOf(W0)
    if ((!fp.ok && (fw.ok || fw.fit > fp.fit)) || (fw.ok && fw.fit >= WIDE_GAIN * fp.fit)) kind = 'wide'
  }
  // 2. room for the predict card; a panel that then cannot seat its text goes wide
  let pick = withCard(kind === 'wide' ? W0 : P0)
  if (kind === 'panel' && !pick.f.ok) {
    const w = withCard(W0)
    if (w.f.ok) pick = w
  }
  // leave the stage set up for the layout picked
  const f = pick.f
  restore(f)
  const side = pick.layout === 'panel' ? sidePlan(track.anchors, track.vars, framesVars) : null
  return { layout: pick.layout, panel: pick.panel, strip: pick.strip, pad: pick.pad, foot: pick.foot, side, ...f }
}

// ---------------------------------------------------------------- stills (a page beat that shows one scene)

/** A still has no predict card or cost bar under it: an even margin all round. */
export const STILL_FIT = { pad: 48, foot: 24, fitMax: 1.25 } // a picture may be drawn up to 1.25× the stage's 2× (the camera's zoom limit)
/** A picture's callouts are drawn by the stage (the site's planNotes placement), this much over the text floor. */
export const STILL_NOTE_SCALE = 1.4

/** createStage options for a still: its callouts become the stage's own notes, as ScenePicture passes them. */
export function stillStageOpts(_plan, still) {
  return {
    scale: 2,
    density: 'comfortable', // ScenePicture draws the picture at comfortable size, whatever the film's density
    paper: false,
    minNoteRows: 0,
    notes: (still.callouts || []).map((c) => ({ target: c.target, text: c.text })),
    noteScale: STILL_NOTE_SCALE,
  }
}
