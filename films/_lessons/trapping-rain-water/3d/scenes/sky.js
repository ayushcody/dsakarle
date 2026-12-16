// sky.js: the skyline of stone pillars with water on top, shared by the Trapping Rain Water scenes.
// skyline(W, H, o) → { X, top(i), surf(x), set(t, s) }. Heights are in units; U world units per unit.
import { clamp, lerp, tag, pin, bar } from "./lib.js";
import { water2 as water } from "./cine.js";

export function skyline(W, H, o = {}) {
  const P = W.P, n = H.length, U = o.U ?? 0.75, gap = o.gap ?? 1.0, cx = o.cx ?? 0;
  const X = (i) => cx + (i - (n - 1) / 2) * gap;
  const pillars = H.map(() => bar(W, { w: gap * 0.97, d: o.d ?? 1.3 }));
  const caps = H.map(() => bar(W, { w: gap * 0.97, d: o.d ?? 1.3 }));
  const waters = H.map(() => water(W));
  const idx = H.map((_, i) => tag(W, String(i), { font: "mono", size: 30, weight: 500, color: P.ink3 }));
  const vals = H.map((h) => tag(W, String(h), { font: "mono", size: 40, weight: 700, color: P.ink2 }));
  const wl = H.map(() => tag(W, "", { font: "mono", size: 38, weight: 700, color: P.waterInk }));
  const api = {
    X, U, n, pillars, waters,
    top: (i) => H[i] * U,
    /** height of the top surface (pillar or water) at world x, for rain */
    surf: (x, wv) => { const i = Math.round((x - X(0)) / gap); if (i < 0 || i >= n) return 0; return (H[i] + (wv ? wv[i] : 0)) * U; },
    /**
     * s: { fade, rise (0..1 or per-i array), water (units per column), waterFade, dim (per-i 0..1),
     *      color (per-i), idxOp, valOp, wlOp (water labels), wlColor }
     */
    set(t, s = {}) {
      const fade = s.fade ?? 1;
      H.forEach((h, i) => {
        const rise = Array.isArray(s.rise) ? s.rise[i] : (s.rise ?? 1);
        const dim = s.dim ? s.dim[i] : 0;
        const hh = Math.max(0.05, h * U * rise);
        const pf = fade * lerp(1, 0.45, dim) * (rise > 0 ? 1 : 0), capH = Math.min(0.08, hh * 0.5);
        pillars[i].set({ x: X(i), h: hh - capH, fade: pf, color: s.color?.[i] ?? P.stone, edge: P.stoneEdge });
        caps[i].set({ x: X(i), y: hh - capH, h: capH, fade: pf, color: s.color?.[i] ?? P.stoneTop, edge: P.stoneEdge });
        const w = s.water ? s.water[i] : 0;
        waters[i].set({ x: X(i), y: h * U * rise, h: w * U, w: gap, d: (o.d ?? 1.3) - 0.12, fade: fade * (s.waterFade ?? 1) * lerp(1, 0.35, dim), color: s.waterColor?.[i], t, wave: s.wave ?? 1 });
        pin(W, idx[i], [X(i), 0.02, (o.d ?? 1.3) / 2 + 0.45], fade * (s.idxOp ?? 0) * lerp(1, 0.3, dim), { refDist: o.refDist ?? 14 });
        pin(W, vals[i], [X(i), hh + 0.32 + w * U, 0], fade * (s.valOp ?? 0) * rise * lerp(1, 0.3, dim), { refDist: o.refDist ?? 14 });
        const wlo = s.wlOp ? (Array.isArray(s.wlOp) ? s.wlOp[i] : s.wlOp) : 0;
        if (wlo > 0) { wl[i].textContent = String(Math.round(w)); if (s.wlColor) wl[i].style.color = s.wlColor; }
        pin(W, wl[i], [X(i), h * U + w * U * 0.5, (o.d ?? 1.3) / 2 + 0.05], fade * wlo * clamp(w * 3), { refDist: o.refDist ?? 14 });
      });
    },
  };
  return api;
}
