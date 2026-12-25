// ng.js: the Next greater short's stage. The temps row (paper tiles, day index under each) stands in front of the
// canteen; the answer row of waits lies in front of it; the stack of days still waiting stands on the right. Arjun plays
// today (i, indigo) behind the temps row; Tara plays the day on top (teal) beside the pile. A pushed day flies from its
// temps tile onto the pile; a popped day drops into its answer cell. Colours: the trace's marks (focus = today, indigo;
// compare = the day on top, teal; discarded = answered, grey); answer cells green when set.
import { paperTile } from "./stackpic.js";
import { stackRig, member, F, counterCard, ruleCard, tag, hud, text, pin, clamp, lerp, E } from "./stk.js";
import D from "./data.js";

export const T = F[0].arrays[0].cells;                         // 73 74 75 71 69 72 76 73
export const G = 1.05, X0 = -7.0, ZR = 3.4, ZA = 5.5, SX = 3.0, SZ = 4.2;
export const X = (j) => X0 + j * G;
export const BASE = { pos: [-1.3, 6.3, 19.3], look: [-1.3, 0.9, 4.4] };
export const BEHIND = 1.1;
const dayOf = (id) => +/day (\d+)/.exec(D.labels[id])[1];
export const rigOf = (W) => stackRig(W, { x: SX, z: SZ, cap: 4, w: 2.5, h: 0.62, gap: 0.08, size: 52, side: 1, inAbove: true, outScale: 0.42,
  fromOf: (B, id) => [X(dayOf(id)), 0.2, ZR], toOf: (id) => [X(dayOf(id)), 0.9, ZA] });
export function rowsOf(W) {
  const P = W.P;
  const temps = T.map((v) => paperTile(W, String(v), { w: 0.92, h: 0.92, d: 0.6, size: 64 }));
  const ans = T.map(() => paperTile(W, "", { w: 0.92, h: 0.55, d: 0.6, size: 60 }));
  const idx = T.map((_, j) => tag(W, String(j), { font: "mono", size: 40, weight: 700, color: P.ink3 }));
  const lab = tag(W, D.varLabels.answer, { size: 44, weight: 650, color: P.ink2 });
  const tlab = tag(W, "temps", { size: 44, weight: 650, color: P.ink2 });
  return {
    set(t, fp, s = {}) {
      const k = clamp(Math.round(fp), 0, F.length - 1), f = F[k], m = f.arrays[0].marks, am = f.arrays[1].marks, cells = f.arrays[1].cells;
      const fade = s.fade ?? 1, ansOp = s.ansOp ?? 1;
      temps.forEach((Tl, j) => {
        const r = m[j] ? m[j] : [];
        const [tint, tk, edge, ink] = r.includes("focus") ? [P.indigo, 0.1, P.indigo, P.indigo] : r.includes("compare") ? [P.teal, 0.1, P.teal, P.teal] : r.includes("discarded") ? [P.raised, 0, P.edge, P.ink3] : [P.raised, 0, P.edge, P.ink];
        const q = s.pos ? s.pos(j) : [X(j), 0, ZR];
        Tl.set({ x: q[0], y: q[1], z: q[2], fade: fade * (s.tFade ? s.tFade(j) : 1), tint, tintK: tk, edge, color: ink, refDist: 13, scale: s.tScale ? s.tScale(j) : 1 });
        pin(W, idx[j], [X(j), 0.02, ZR + 0.95], fade * (s.idxOp ?? 1), { refDist: 13 });
      });
      ans.forEach((A, j) => {
        const v = cells[j], changed = am[j] && am[j].includes("changed"), wave = s.wave ? s.wave(j) : 0, set = v !== 0;
        const g = Math.max(wave, changed ? 1 : 0);
        A.set({ x: X(j), y: 0, z: ZA, fade: fade * ansOp, text: String(v), tint: P.found, tintK: g > 0 ? 0.12 * g : 0, edge: g > 0 || set ? P.found : P.edge, color: set ? P.foundInk : P.ink3, refDist: 13, scale: 1 + 0.08 * (s.pulse ? s.pulse(j) : 0) });
      });
      pin(W, lab, [X(0) - 1.1, 0.3, ZA], fade * ansOp, { refDist: 13 });
      pin(W, tlab, [X(0) - 1.05, 0.5, ZR], fade * (s.idxOp ?? 1), { refDist: 13 });
    },
  };
}
export const tara = (W) => member(W, "Tara", "top");
export const arjun = (W) => member(W, "Arjun", "i", { pillDz: BEHIND + 3.0 });
export const TARA = { x: SX + 2.0, z: SZ + 0.1 };
export const arjunX = (fp) => {
  const k = Math.min(Math.floor(fp), F.length - 1), u = clamp(fp - k), a = F[k].vars.i, b = F[Math.min(k + 1, F.length - 1)].vars.i;
  const off = (n) => (n === 0 ? X(0) - 0.9 : X(T.length - 1) + 1.0);
  const xa = a === null ? off(k) : X(a), xb = b === null ? off(Math.min(k + 1, F.length - 1)) : X(b);
  return [lerp(xa, xb, E.inOut(u)), xa !== xb ? Math.sin(Math.PI * u) * 0.5 : 0];
};
const dash = "–";
export function hudOf(W) {
  const P = W.P, rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 });
  return {
    rule: (f, op) => { text(rule, ruleCard(P, f.at)); hud(rule, 800, 120, op, { ax: -50 }); },
    counter: (f, op, o = {}) => {
      const v = f.vars, L = D.varLabels;
      text(cnt, counterCard(P, [[L.i, v.i === null ? dash : String(v.i), P.indigo], [L.top, v.top === null ? dash : String(v.top), P.teal]], { minW: 300 }));
      hud(cnt, 1840, 150, op, { ax: -100, scale: o.scale ?? 1 });
    },
  };
}
