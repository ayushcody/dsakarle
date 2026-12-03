// DSA Karle film runtime: draws the whole film at time t from the plan that build-film.mjs wrote.
// renderAt(t) is a pure function of t and the plan: it builds the chrome DOM for t (swapping a slot only when its markup changed)
// and redraws the stage, so HyperFrames can seek to any frame in any order. GSAP is only the clock (template/index.html).
//
// Browser ESM; imported from the built project as assets/kit/lib/film-runtime.js.

import * as C from '../chrome.js'
import { createStage } from '../film-stage.js'
import { PANEL_FOOT, PANEL_PAD, stageFit } from './fit.js'

const { LAYOUT, ease, clamp01 } = C

/** Opacity of a [t0, t1) segment with xfade-long fades on both edges; the first segment starts opaque. */
function segAlpha(t, t0, t1, xf, first) {
  if (t < t0 || t >= t1 + xf) return 0
  const a = first ? 1 : ease.out1((t - t0) / xf)
  const b = t >= t1 ? 1 - ease.out1((t - t1) / xf) : 1
  return Math.min(a, b)
}

/**
 * Replace a container's children only when the markup changed. Output stays a pure function of t; keeping
 * unchanged nodes in place stops HyperFrames' checks from reading every frame as new text (line_unread).
 */
function setKids(container, nodes) {
  const html = nodes.map((n) => n.outerHTML).join('')
  if (container.__fkHtml === html) return
  container.replaceChildren(...nodes)
  container.__fkHtml = html
}

/**
 * Default side for a margin note: pointer A tags sit below the row and pointer B tags above it (semantics.ts),
 * and an array's window bracket is drawn below; everything else is noted above.
 */
function noteSide(scene, target, side) {
  if (side) return side
  if (target === 'window') return 'below'
  const m = /^ptr:(.+)$/.exec(target)
  if (m) {
    const p = (scene.pointers || []).find((q) => q.name === m[1])
    if (p && p.role === 'ptrA') return 'below'
  }
  return 'above'
}

function el(tag, cls, style) {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (style) Object.assign(e.style, style)
  return e
}

export function mountFilm(root, plan, opts = {}) {
  const make = opts.createStage || createStage
  const XF = plan.timing.xfade
  const TW = plan.timing.tween
  root.replaceChildren()
  Object.assign(root.style, { position: 'absolute', inset: '0', overflow: 'hidden', background: 'var(--paper)' })

  // ---- one persistent stage layer per track (the stage scene is drawn in place; chrome is rebuilt per frame)
  const stages = {}
  for (const [k, tr] of Object.entries(plan.tracks)) {
    const layer = el('div', 'fk-abs', { inset: '0', opacity: '0' })
    const panel = el('div', 'fk-abs fk-card fk-graph fk-panel', { left: `${LAYOUT.panel.x}px`, top: `${LAYOUT.panel.y}px`, width: `${LAYOUT.panel.w}px`, height: `${LAYOUT.panel.h}px` })
    const holder = el('div', 'fk-abs', { left: '0', top: '0', transformOrigin: '0 0' })
    holder.setAttribute('data-layout-allow-overflow', '') // the layout box's empty margins are cropped by the panel
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('aria-hidden', 'true')
    svg.style.overflow = 'visible'
    holder.append(svg)
    panel.append(holder)
    // Fixed slots, each replaced only when its own markup changes (see setKids).
    const chrome = el('div', 'fk-abs', { inset: '0' })
    const slots = { hdr: el('div'), rail: el('div'), vars: el('div'), fx: el('div') }
    const side = el('div', 'fk-abs', { left: `${LAYOUT.side.x}px`, top: `${LAYOUT.side.y}px`, width: `${LAYOUT.side.w}px`, height: `${LAYOUT.side.h}px`, display: 'flex', flexDirection: 'column', gap: '40px' })
    side.append(slots.rail, slots.vars)
    chrome.append(slots.hdr, side, slots.fx)
    layer.append(panel, chrome)
    root.append(layer)
    const st = make(svg, { scale: 2, density: plan.density, paper: false, moveSeconds: TW })
    // One box and scale for every frame of the track (pure: layout code, no DOM measuring).
    // The fit also sets the stage's text floor, so every label renders ≥ 32 px on the canvas.
    const { w, h, x0, x1, y0, y1, fit } = stageFit(st, tr.frames.map((f) => f.scene), LAYOUT.panel)
    stages[k] = { layer, panel, holder, svg, slots, st, w, h, x0, x1, y0, y1, fit, tr, drawn: '' }
  }
  // Stills (page beats that show one scene, e.g. the lesson's picture): full-width graph-paper card.
  const STILL = { x: LAYOUT.panel.x, y: LAYOUT.panel.y, w: LAYOUT.side.x + LAYOUT.side.w - LAYOUT.panel.x, h: LAYOUT.panel.h }
  const stillStages = new Map() // one stage (and text floor) per still scene
  function stillNode(still, t) {
    let ss = stillStages.get(still.scene)
    if (!ss) {
      const st = make(null, { scale: 2, density: plan.density, paper: false })
      ss = { st, f: stageFit(st, [still.scene], STILL) }
      stillStages.set(still.scene, ss)
    }
    const stillStage = ss.st
    const f = ss.f
    const s = f.fit
    const ox = STILL.w / 2 - (s * (f.x0 + f.x1)) / 2
    const oy = PANEL_PAD / 2 + (STILL.h - PANEL_FOOT) / 2 - (s * (f.y0 + f.y1)) / 2
    const r = stillStage.render(still.scene, still.scene, 1)
    const card = el('div', 'fk-abs fk-card fk-graph fk-panel', { left: `${STILL.x}px`, top: `${STILL.y}px`, width: `${STILL.w}px`, height: `${STILL.h}px` })
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('width', String(r.w))
    svg.setAttribute('height', String(r.h))
    svg.setAttribute('viewBox', `0 0 ${r.w} ${r.h}`)
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('class', 'fk-abs')
    svg.setAttribute('data-layout-allow-overflow', '')
    svg.style.cssText = `left:0;top:0;overflow:visible;transform-origin:0 0;transform:translate(${ox}px, ${oy}px) scale(${s})`
    svg.innerHTML = r.body
    card.append(svg)
    const out = [card]
    const avoid = []
    for (const c of still.callouts) {
      const b = stillStage.target(still.scene, c.target)
      if (!b) continue
      const side = noteSide(still.scene, c.target, c.side)
      const cb = { x: STILL.x + ox + s * b.x, y: STILL.y + oy + s * b.y, w: s * b.w, h: s * b.h }
      const o = { side, tone: c.tone, dx: c.dx, dy: c.dy, bounds: STILL, avoid }
      // Reserve the slot even before the note writes on, so notes never jump when a later one appears.
      if (t < c.t) { avoid.push(C.notePlace(cb, c.text, o)); continue }
      out.push(C.note(cb, c.text, { ...o, p: (t - c.t) / 0.6 }))
    }
    return out
  }

  const overlay = el('div', 'fk-abs', { inset: '0' })
  root.append(overlay)

  // Merge consecutive stage segments of one track: the stage persists (match cut) and only chrome changes.
  const stageRuns = []
  for (const s of plan.segments) {
    if (s.type !== 'stage') continue
    const last = stageRuns[stageRuns.length - 1]
    if (last && last.track === s.track && Math.abs(last.t1 - s.t0) < 1e-6) last.t1 = s.t1
    else stageRuns.push({ track: s.track, t0: s.t0, t1: s.t1 })
  }

  /** Where the stage of `track` sits at time t (with a slow 1.5% drift across its run): canvas = panel + o + s·p. */
  function placement(k, t) {
    const S = stages[k]
    const run = stageRuns.find((r) => r.track === k && t >= r.t0 - XF && t < r.t1 + XF) || stageRuns.find((r) => r.track === k)
    const drift = run ? 1 + 0.015 * ease.inOut2((t - run.t0) / Math.max(1, run.t1 - run.t0)) : 1
    const s = S.fit * drift
    const cx = LAYOUT.panel.w / 2
    const cy = PANEL_PAD / 2 + (LAYOUT.panel.h - PANEL_FOOT) / 2
    return { s, ox: cx - s * (S.x0 + S.x1) / 2, oy: cy - s * (S.y0 + S.y1) / 2 }
  }

  function frameAt(k, t) {
    const ev = plan.frameEvents[k] || []
    let i = -1
    for (let j = 0; j < ev.length; j++) if (ev[j].t <= t + 1e-9) i = j
    if (i < 0) return { cur: ev.length ? ev[0].frame : 0, prev: ev.length ? ev[0].frame : 0, since: 1e9 }
    return { cur: ev[i].frame, prev: i > 0 ? ev[i - 1].frame : ev[i].frame, since: t - ev[i].t }
  }

  function renderAt(t) {
    t = Math.max(0, Math.min(t, plan.duration))
    const overlayKids = []

    // ---- stage layers
    for (const [k, S] of Object.entries(stages)) {
      const runs = stageRuns.filter((r) => r.track === k)
      const a = Math.max(0, ...runs.map((r) => segAlpha(t, r.t0, r.t1, XF, r.t0 === 0)))
      S.layer.style.opacity = String(a)
      if (a <= 0) continue
      const { cur, prev, since } = frameAt(k, t)
      const frames = S.tr.frames
      const p = clamp01(since / TW)
      const key = p >= 1 ? `${cur}` : `${prev}>${cur}@${p}`
      if (S.drawn !== key) {
        S.st.draw(frames[prev].scene, frames[cur].scene, p) // film-stage eases internally (power3.out)
        S.drawn = key
      }
      const pl = placement(k, t)
      S.holder.style.transform = `translate(${pl.ox}px, ${pl.oy}px) scale(${pl.s})`

      const seg = plan.segments.find((s) => s.type === 'stage' && s.track === k && t >= s.t0 && t < s.t1) ||
        plan.segments.filter((s) => s.type === 'stage' && s.track === k && s.t0 <= t).pop() ||
        plan.segments.find((s) => s.type === 'stage' && s.track === k)
      setKids(S.slots.hdr, [C.header(plan.eyebrow, seg ? seg.chapter : '')])
      const rr = (plan.railReveals || []).find((r) => r.track === k && t >= r.t0 && t < r.t1)
      const reveal = rr ? Object.fromEntries(Object.entries(rr.at).map(([a, at]) => [a, (t - at) / 0.5])) : undefined
      setKids(S.slots.rail, [C.ruleRail(S.tr.anchors, frames[cur].at, { p: frames[prev].at === frames[cur].at ? 1 : since / 0.16, reveal })])
      setKids(S.slots.vars, [C.varsPanel(S.tr.vars, frames[cur].vars, { prev: prev !== cur ? frames[prev].vars : null, since })])

      // Margin notes point at targets in the current frame; predict card and cost bar sit under the scene.
      const fx = []
      const avoid = []
      for (const n of plan.notes) {
        if (n.track !== k || t < n.t0 || t >= n.t1 + XF) continue
        const box = S.st.target(frames[cur].scene, n.target)
        if (!box) continue
        const side = noteSide(frames[cur].scene, n.target, n.side)
        const cb = { x: LAYOUT.panel.x + pl.ox + pl.s * box.x, y: LAYOUT.panel.y + pl.oy + pl.s * box.y, w: pl.s * box.w, h: pl.s * box.h }
        const node = C.note(cb, n.text, { p: (t - n.t0) / 0.6, side, tone: n.tone, dx: n.dx, dy: n.dy, size: n.size, bounds: LAYOUT.panel, avoid })
        node.style.opacity = String(t >= n.t1 ? 1 - ease.out1((t - n.t1) / XF) : 1)
        fx.push(node)
      }
      for (const q of plan.predicts) {
        if (q.track !== k || t < q.t0 || t >= q.t1 + XF) continue
        const node = C.predictCard(q.prompt, q.options, { p: (t - q.t0) / 0.45 })
        if (t >= q.t1) node.style.opacity = String(1 - ease.out1((t - q.t1) / XF))
        fx.push(node)
      }
      for (const c of plan.costs) {
        if (t < c.t0 || t >= c.t1 + XF) continue
        const node = C.costBar(c.time, c.space, { p: (t - c.t0) / 0.8 })
        if (t >= c.t1) node.style.opacity = String(1 - ease.out1((t - c.t1) / XF))
        fx.push(node)
      }
      setKids(S.slots.fx, fx)
    }

    // ---- title, page and end segments (each draws itself with its own fade)
    for (const s of plan.segments) {
      if (s.type === 'stage') continue
      const a = segAlpha(t, s.t0, s.t1, XF, s.t0 === 0)
      if (a <= 0) continue
      let node
      if (s.type === 'title') node = C.titleCard(plan.glyph, plan.eyebrow, plan.title, (t - s.t0) / Math.max(0.1, s.t1 - s.t0))
      else if (s.type === 'end') node = C.endCard((t - s.t0) / Math.max(0.1, s.t1 - s.t0))
      else if (s.still) node = [C.header(plan.eyebrow, s.page.eyebrow || ''), ...stillNode(s.still, t)]
      else node = C.page(s.page, { p: (t - s.t0) / 0.5, lineT: s.page.lines.map((l) => (t - l.t) / 0.5) })
      const wrap = el('div', 'fk-abs', { inset: '0', opacity: String(a), background: 'var(--paper)' })
      wrap.append(...[node].flat())
      overlayKids.push(wrap)
    }
    setKids(overlay, overlayKids)
  }

  return { renderAt, duration: plan.duration, plan }
}
