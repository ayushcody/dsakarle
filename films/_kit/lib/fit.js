// Where a track's scenes sit in the stage panel: one fixed box and scale for every frame of the track,
// so cells never jump between frames. Shared by the browser runtime and build-film.mjs (text audit).
//
// film-stage's size() is the site's layout box (an array is always 680 layout px wide, 1360 at 2x), which
// is wider than the film's 62% panel. Arrays crop to their content (cells, pointer tags, window, the
// label on the left) so the cells keep their size; other kinds fit their whole box.

export const PANEL_PAD = 40
/** Panel height kept clear under the scene (predict card / cost bar sit there). */
export const PANEL_FOOT = 150

function arrayContent(st, scene) {
  const n = Array.isArray(scene.cells) ? scene.cells.length : 0
  let x0 = Infinity
  let x1 = -Infinity
  for (let i = 0; i < n; i++) {
    const b = st.target(scene, `cell:${i}`)
    if (b) { x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x + b.w) }
  }
  for (const p of scene.pointers || []) {
    const b = st.target(scene, `ptr:${p.name}`)
    if (b) { x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x + b.w) }
  }
  if (!Number.isFinite(x0)) return null
  // the array label ("nums") is drawn right-aligned 12 layout px left of cell 0
  const label = scene.label ? 24 + String(scene.label).length * 18 : 0
  return { x0: x0 - label - 16, x1: x1 + 24 }
}

/**
 * @param st a film-stage instance; @param scenes every scene of the track; @param panel {w, h}
 * @returns {w, h, x0, x1, fit} : the svg box (max over frames), the horizontal content range, and the scale.
 */
export function stageFit(st, scenes, panel) {
  let w = 1
  let h = 1
  let x0 = Infinity
  let x1 = -Infinity
  for (const sc of scenes) {
    const s = st.size(sc)
    if (s) { w = Math.max(w, s.w); h = Math.max(h, s.h) }
    const c = sc.kind === 'array' ? arrayContent(st, sc) : null
    if (c) { x0 = Math.min(x0, c.x0); x1 = Math.max(x1, c.x1) }
    else { x0 = Math.min(x0, 0); x1 = Math.max(x1, s ? s.w : w) }
  }
  x0 = Math.max(0, x0)
  x1 = Math.min(w, x1)
  const cw = Math.max(1, x1 - x0)
  const fit = Math.min(1, (panel.w - 2 * PANEL_PAD) / cw, (panel.h - PANEL_PAD - PANEL_FOOT) / h)
  return { w, h, x0, x1, fit }
}
