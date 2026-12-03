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

export const PANEL_PAD = 40
/** Panel height kept clear under the scene (predict card / cost bar sit there). */
export const PANEL_FOOT = 150
/** Largest zoom over the site's 2× (a small scene is not blown up past this). */
export const FIT_MAX = 1
export const MIN_STAGE_TEXT = 32

function measure(st, scenes, avail) {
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
  const fit = Math.min(FIT_MAX, avail.w / Math.max(1, x1 - x0), avail.h / Math.max(1, y1 - y0))
  return { w, h, x0, x1, y0, y1, fit }
}

/**
 * @param st a film-stage instance (its text floor is set here); @param scenes every scene of the track;
 * @param panel {w, h}; @param opts {minText}
 * @returns {w, h, x0, x1, y0, y1, fit, floor}: the svg box (max over frames), the drawn range, the scale,
 *          and the text floor (layout px) the stage now renders with.
 */
export function stageFit(st, scenes, panel, opts = {}) {
  const minText = opts.minText ?? MIN_STAGE_TEXT
  const avail = { w: panel.w - 2 * PANEL_PAD, h: panel.h - PANEL_PAD - PANEL_FOOT }
  if (typeof st.setTextFloor !== 'function') return { ...measure(st, scenes, avail), floor: 0 }
  if (typeof st.setTrack === 'function') st.setTrack(scenes, { aspect: avail.w / avail.h })
  const at = (fit) => {
    st.setTextFloor(minText / (st.scale * fit))
    return measure(st, scenes, avail)
  }
  // 1. walk down from the largest zoom until the box the floor needs fits the panel at that scale
  let used = FIT_MAX
  let m = at(used)
  let ok = m.fit >= used - 1e-9
  for (let i = 0; i < 24 && !ok; i++) {
    used = m.fit * 0.99 // aim a little under, so the next floor's growth is already paid for
    m = at(used)
    ok = m.fit >= used - 1e-9
  }
  if (ok) {
    // 2. the walk can overshoot (a composite may switch arrangement): bisect for the largest scale that
    //    still seats its own floor, so text lands at (or just over) the minimum, not far above it
    let lo = used
    let hi = FIT_MAX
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
  return { ...m, floor: st.textFloor, ok, fitUsed: used }
}
