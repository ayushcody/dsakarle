// run.js (climb-stairs short): the fort stairs as the Stage's dp row, drawn from the real trace (data.js).
// row.set(t, f, since, s) shows trace frame f: the values in the cells, the focus cell coral with the i pointer under
// it, the two cells it reads amber with arcs into it, a new value popping in with a warm flash, the answer found-green.
import { E, ramp, win, lerp, clamp, pin, pill, line } from "./lib.js";
import { fort, stairX, N, FACE_Z, ROW_H } from "./fort.js";
import D from "./data.js";

export function row(W, o = {}) {
  const P = W.P, F = fort(W);
  const iPtr = pill(W, `<span style="font-family:'JetBrains Mono',monospace">▲ i</span>`, { size: 48, weight: 700, color: P.indigo, style: `border:3px solid ${P.indigo}` });
  const dpLab = pill(W, `<span style="font-family:'JetBrains Mono',monospace">dp</span>`, { size: 52, weight: 700, color: P.ink });
  const arcPts = (a, b, h) => { const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; pts.push([lerp(stairX(a) + 0.12, stairX(b) - 0.12, u), ROW_H + 0.62 + Math.sin(Math.PI * u) * h, FACE_Z - 0.2]); } return pts; };
  const arcs = [...Array(N + 1)].map((_, i) => (i >= 2 ? [line(W, arcPts(i - 1, i, 0.32), { color: P.amber, r: 0.045 }), line(W, arcPts(i - 2, i, 0.62), { color: P.amber, r: 0.045 })] : null));
  return {
    F,
    /** s: { flat (0 stairs .. 1 row), plaqueOp, idxOp, dpOp, ptrOp, arcOp, wave (found-green up to stair k), lit, towerFade, refDist, valsOverride } */
    set(t, f, since, s = {}) {
      const fr = D.frames[Math.max(0, f)], at = fr.at, vals = s.vals ?? fr.rows[0];
      const focus = fr.cell ? fr.cell[1] : null, cmp = fr.compare.map((x) => x[1]), chg = fr.changed.map((x) => x[1]), fnd = fr.found.map((x) => x[1]);
      const tint = [], tintK = [], edge = [], col = [], lit = [], pop = [];
      const wave = s.wave ?? -1;
      for (let i = 0; i <= N; i++) {
        let r = null, k = 0;
        if (at === "base" && chg.includes(i)) { r = P.found; k = 0.45; }
        if (at === "look" && i === focus) { r = P.coral; k = 0.4; }
        if (at === "look" && cmp.includes(i)) { r = P.amber; k = 0.35; }
        if (at === "fill" && i === focus) { r = P.coral; k = 0.4; }
        if (fnd.includes(i)) { r = P.found; k = 0.5; }
        if (wave >= i) { r = P.found; k = 0.45; }
        tint.push(r); tintK.push(k);
        edge.push(r ?? P.edge); col.push(r === P.coral ? P.coralInk : r === P.amber ? P.amberInk : r === P.found ? P.foundInk : P.ink);
        const flash = at === "fill" && i === focus ? 1 - ramp(since, 0.15, 0.7) : 0;
        lit.push(Math.max(flash, wave >= i ? 0.55 : 0, fnd.includes(i) ? 0.6 : 0, (s.lit ?? 0)));
        pop.push(at === "fill" && i === focus ? lerp(0.6, 1, ramp(since, 0, 0.45, E.outBack)) : 1);
      }
      const flat = s.flat ?? 1;
      F.set(t, { flat, towerFade: s.towerFade ?? 1 - flat, vals, tint, tintK, plaqueEdge: edge, plaqueColor: col, lit, glowColor: tint.map((x) => (x === P.coral ? P.amber : x ?? P.amber)), plaqueScale: pop,
        plaqueOpAll: s.plaqueOp ?? 1, idxOp: s.idxOp ?? flat, refDist: s.refDist ?? 10.5, plaquePx: Math.round(lerp(76, 84, flat)), plaqueW: Math.round(lerp(96, 104, flat)), torches: 0.25 });
      pin(W, dpLab, [stairX(0) - 0.95, ROW_H * 0.55, FACE_Z], (s.dpOp ?? 1) * clamp(flat * 2 - 1), { refDist: 10.5 });
      const on = (at === "look" || at === "fill") && focus !== null;
      pin(W, iPtr, [stairX(focus ?? 2), -0.32, FACE_Z + 0.4], on ? (s.ptrOp ?? 1) * clamp(flat * 2 - 1) : 0, { refDist: 10.5 });
      arcs.forEach((a, i) => {
        if (!a) return;
        const mine = on && focus === i;
        const k = mine ? (at === "look" ? ramp(since, 0.1, 0.5) : 1) : 0, op = mine ? (s.arcOp ?? 1) * (at === "fill" ? 1 - ramp(since, 0.5, 0.5) : 1) * clamp(flat * 3 - 2) : 0;
        a[0].draw(k, op); a[1].draw(k, op);
      });
    },
  };
}
export { E, ramp, win, lerp, clamp };
