// br.js: the Matching brackets short's stage. The string s is a row of paper tiles in front of the canteen (read left to
// right); the stack of open brackets stands on the right. Arjun plays i (indigo), standing behind the tile being read;
// Tara plays the top of the stack (teal), beside the pile. A pushed opener flies from its tile up onto the pile; a
// popped opener lifts off the top. Tile colours are the trace's marks: focus/compare coral, found green, visited grey.
import { paperTile } from "./stackpic.js";
import { stackRig, member, F, counterCard, ruleCard, tag, hud, text, clamp, lerp, E } from "./stk.js";
import D from "./data.js";

export const S = F[0].arrays[0].cells;                         // "{[()]}()"
export const G = 1.05, X0 = -6.6, ZR = 4.4, SX = 2.6, SZ = 4.4;
export const X = (j) => X0 + j * G;
export const BASE = { pos: [-1.0, 6.0, 21.2], look: [-1.0, 1.6, ZR] };
export const BEHIND = 1.2;
export const rigOf = (W) => {
  const r = stackRig(W, { x: SX, z: SZ, cap: 4, w: 1.6, h: 0.62, gap: 0.08, size: 80, side: 1, inAbove: true, fromOf: (B) => [X(B.vars.i), 0.2, ZR] });
  return r;
};
/** where a pushed opener comes from: its tile in the string */
export function rowOf(W) {
  const P = W.P;
  const tiles = S.map((ch) => paperTile(W, ch, { w: 0.92, h: 0.92, d: 0.6, size: 84 }));
  return {
    tiles,
    set(t, fp, s = {}) {
      const k = clamp(Math.round(fp), 0, F.length - 1), f = F[k], m = f.arrays[0].marks;
      tiles.forEach((T, j) => {
        const r = m[j] ? m[j][0] : null, wave = s.wave ? s.wave(j) : 0;
        const [tint, tk, edge, ink] = wave > 0 ? [P.found, 0.12 * wave, P.found, P.foundInk]
          : r === "focus" ? [P.coral, 0, P.coral, P.coralInk] : r === "compare" ? [P.coral, 0.12, P.coral, P.coralInk]
          : r === "found" ? [P.found, 0.12, P.found, P.foundInk] : r === "visited" ? [P.raised, 0, P.edge, P.ink3] : [P.raised, 0, P.edge, P.ink];
        const q = s.pos ? s.pos(j) : [X(j), s.y ? s.y(j) : 0, ZR];
        T.set({ x: q[0], y: q[1], z: q[2], fade: s.fade ? s.fade(j) : 1, tint, tintK: tk, edge, color: ink, refDist: 13, scale: s.scale ? s.scale(j) : 1 });
      });
    },
  };
}
export const tara = (W) => member(W, "Tara", "top", { pillDz: 1.2 });
export const arjun = (W) => member(W, "Arjun", "i", { pillDz: 1.2 + 1.0 });
export const TARA = { x: SX + 3.35, z: SZ + 0.1 };
/** Arjun's spot at fractional frame fp: behind the tile being read */
export const arjunX = (fp) => {
  const k = Math.min(Math.floor(fp), F.length - 1), u = clamp(fp - k), a = F[k].vars.i, b = F[Math.min(k + 1, F.length - 1)].vars.i;
  const xa = a === null ? X(0) - 1.1 : X(a), xb = b === null ? X(0) - 1.1 : X(b);
  return [lerp(xa, xb, E.inOut(u)), xa !== xb ? Math.sin(Math.PI * u) * 0.5 : 0];
};
const dash = "–";
export function hudOf(W) {
  const P = W.P, rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 });
  return {
    rule: (f, op) => { text(rule, ruleCard(P, f.at)); hud(rule, 800, 120, op, { ax: -50 }); },
    counter: (f, op, o = {}) => {
      const v = f.vars, L = D.varLabels;
      const rows = [[L.ch, v.ch ?? dash, P.indigo], [L.top, v.top ?? dash, P.teal], [L.open, String(v.open), P.ink]];
      if (v.valid !== null) rows.push([L.valid, String(v.valid), P.foundInk]);
      text(cnt, counterCard(P, rows, { minW: 300, edge: v.valid ? P.found : P.rule }));
      hud(cnt, 1840, 50, op, { ax: -100, scale: o.scale ?? 1 });
    },
  };
}
