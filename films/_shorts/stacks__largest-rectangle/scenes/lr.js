// lr.js: the Largest rectangle short's stage. The histogram (the trace's heights) stands as paper bars in front of the
// canteen, height on top and index below; the stack of open bars stands on the right. Arjun plays the current bar (i,
// indigo) in front of it; Tara plays the bar on top (teal) beside the pile. A pushed bar flies from its bar onto the pile;
// on a measure frame a coral frame spans the trace's window at height area / width; the best is found-green at the end.
// The height-0 sentinel (i = 6) is a flat coral marker after the last bar.
import { bar, frame as rectFrame } from "./lib.js";
import { stackRig, member, F, counterCard, ruleCard, tag, hud, text, pin, clamp, lerp, E } from "./stk.js";
import D from "./data.js";

export const H = F[0].arrays[0].cells;                         // 2 1 5 6 2 3
export const G = 1.15, X0 = -6.6, ZR = 4.0, SX = 2.2, SZ = 4.2, U = 0.42;
export const X = (j) => X0 + j * G;
export const BASE = { pos: [-1.6, 5.4, 18.6], look: [-1.6, 1.3, 4.2] };
const barOf = (id) => +/bar (\d+)/.exec(D.labels[id])[1];
export const rigOf = (W) => stackRig(W, { x: SX, z: SZ, cap: 4, w: 2.3, h: 0.62, gap: 0.08, size: 52, side: 1, inAbove: true,
  fromOf: (B, id) => [X(barOf(id)), H[barOf(id)] * U, ZR] });
/** the rectangle a measure frame shows: [x0, x1, height] (height = area / width, from the trace) */
export const rectOf = (f) => { const w = f.arrays[0].window; if (!w || f.vars.area === null) return null; const n = w.end - w.start + 1; return [X(w.start) - G / 2 + 0.06, X(w.end) + G / 2 - 0.06, (f.vars.area / n) * U, f.vars.area]; };
export function histOf(W) {
  const P = W.P;
  const bars = H.map(() => bar(W, { w: 0.92, d: 0.92 }));
  const vals = H.map((v) => tag(W, String(v), { font: "mono", size: 56, weight: 700, color: P.ink }));
  const idx = [...H, 0].map((_, j) => tag(W, String(j), { font: "mono", size: 40, weight: 700, color: P.ink3 }));
  const sent = bar(W, { w: 0.92, d: 0.92 });
  const sentL = tag(W, "0", { font: "mono", size: 56, weight: 700, color: P.coralInk });
  const win = rectFrame(W, { color: P.coral });
  const areaL = tag(W, "", { size: 40 });
  return {
    set(t, fp, s = {}) {
      const k = clamp(Math.round(fp), 0, F.length - 1), f = F[k], m = f.arrays[0].marks, fade = s.fade ?? 1;
      H.forEach((v, j) => {
        const r = m[j] ?? [], hh = v * U * (s.grow ? s.grow(j) : 1);
        const [col, edge, ink] = r.includes("found") ? ["#CFE8D5", P.found, P.foundInk] : r.includes("focus") ? ["#B9BDE6", P.indigo, P.indigo] : r.includes("compare") ? ["#A9D4CB", P.teal, P.teal] : r.includes("discarded") ? ["#D8D2C8", P.edge, P.ink3] : [P.stoneTop, P.stoneEdge, P.ink];
        bars[j].set({ x: X(j), z: ZR, h: Math.max(0.02, hh), color: col, edge, fade: fade * (s.barOp ?? 1) });
        vals[j].style.color = ink;
        pin(W, vals[j], [X(j), hh + 0.32, ZR], fade * (s.valOp ?? 1), { refDist: 13 });
        pin(W, idx[j], [X(j), 0.02, ZR + 0.85], fade * (s.idxOp ?? 1), { refDist: 13 });
      });
      const so = f.vars.i === 6 ? 1 : 0;
      sent.set({ x: X(6), z: ZR, h: 0.06, color: P.coral, edge: P.coral, fade: fade * so });
      pin(W, sentL, [X(6), 0.4, ZR], fade * so, { refDist: 13 });
      pin(W, idx[6], [X(6), 0.02, ZR + 0.85], fade * so, { refDist: 13 });
      const R = s.noRect ? null : rectOf(f);
      win.set(R ? { x0: R[0], x1: R[1], h: R[2], z: ZR - 0.5, d: 1.1, fade: fade } : { x0: 0, x1: 1, fade: 0 });
      if (R) text(areaL, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:14px;padding:4px 18px;font-size:44px;font-weight:700;color:${P.coralInk}">area <span style="font-family:'JetBrains Mono',monospace">${R[3]}</span></div>`);
      pin(W, areaL, R ? [(R[0] + R[1]) / 2, R[2] + 1.0, ZR] : [0, 0, 0], R ? fade : 0, { refDist: 13 });
    },
  };
}
export const tara = (W) => member(W, "Tara", "top");
export const arjun = (W) => member(W, "Arjun", "i", { pillDz: 0.9 });
export const TARA = { x: SX + 2.0, z: SZ + 0.1 };
export const AZ = ZR + 1.3;
export const arjunX = (fp) => {
  const k = Math.min(Math.floor(fp), F.length - 1), u = clamp(fp - k), a = F[k].vars.i, b = F[Math.min(k + 1, F.length - 1)].vars.i;
  const off = (n) => (n === 0 ? X(0) - 1.0 : X(6) + 0.9);
  const xa = (a === null ? off(k) : X(a)) + 0.45, xb = (b === null ? off(k + 1) : X(b)) + 0.45;
  return [lerp(xa, xb, E.inOut(u)), xa !== xb ? Math.sin(Math.PI * u) * 0.5 : 0];
};
const dash = "–";
export function hudOf(W) {
  const P = W.P, rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 });
  return {
    rule: (f, op) => { text(rule, ruleCard(P, f.at)); hud(rule, 800, 120, op, { ax: -50 }); },
    counter: (f, op, o = {}) => {
      const v = f.vars, L = D.varLabels;
      text(cnt, counterCard(P, [[L.i, v.i === null ? dash : String(v.i), P.indigo], [L.top, v.top === null ? dash : String(v.top), P.teal], [L.area, v.area === null ? dash : String(v.area), P.coralInk], [L.best, String(v.best), P.foundInk]], { minW: 300, vsize: 64 }));
      hud(cnt, 1840, 150, op, { ax: -100, scale: o.scale ?? 1 });
    },
  };
}
