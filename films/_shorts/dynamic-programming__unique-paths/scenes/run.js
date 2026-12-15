// run.js (unique-paths short): the fort courtyard's 3 x 4 flagstones as the Stage's dp table, drawn from the real
// trace (data.js). grid.set(t, f, since, s) shows trace frame f: the values on the stones, the focus stone coral, the
// two stones it reads (above, left) amber with arcs into it, a new value popping in with a warm flash, the answer
// found-green; row and column indexes along the edges.
import { E, ramp, win, lerp, clamp, pin, pill, tag, line } from "./lib.js";
import { courtyard, CT, ctX, ctZ } from "./fort.js";
import D from "./data.js";

export const stoneP = (r, c, y = 0.3) => [ctX(c), y, ctZ(r)];
export function grid(W, o = {}) {
  const P = W.P, C = courtyard(W);
  const arc = (r0, c0, r1, c1) => { const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([lerp(ctX(c0), ctX(c1), u), 0.45 + Math.sin(Math.PI * u) * 0.75, lerp(ctZ(r0), ctZ(r1), u)]); } return pts; };
  const arcs = {};
  for (let r = 1; r < CT.rows; r++) for (let c = 1; c < CT.cols; c++) arcs[`${r},${c}`] = [line(W, arc(r - 1, c, r, c), { color: P.amber, r: 0.06 }), line(W, arc(r, c - 1, r, c), { color: P.amber, r: 0.06 })];
  const colL = D.colLabels.map((s) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;font-size:46px;font-weight:700;color:${P.ink2}">${s}</span>`, { size: 46 }));
  const rowL = D.rowLabels.map((s) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;font-size:46px;font-weight:700;color:${P.ink2}">${s}</span>`, { size: 46 }));
  return {
    C,
    /** s: { idxOp, arcOp, plaqueOp, wave (stones lit found-green: (r, c) => 0..1), refDist } */
    set(t, f, since, s = {}) {
      const fr = D.frames[Math.max(0, f)], at = fr.at, rows = fr.rows;
      const is = (list, r, c) => list.some(([a, b]) => a === r && b === c);
      const cell = fr.cell;
      const vals = [], tint = [], tintK = [], edge = [], col = [], lit = [], sc = [], op = [];
      for (let r = 0; r < CT.rows; r++) {
        [vals, tint, tintK, edge, col, lit, sc, op].forEach((a) => a.push([]));
        for (let c = 0; c < CT.cols; c++) {
          let role = null;
          if (at === "base" && is(fr.changed, r, c)) role = "found";
          if ((at === "look" || at === "fill") && cell && cell[0] === r && cell[1] === c) role = "focus";
          if (at === "look" && is(fr.compare, r, c)) role = "compare";
          if (is(fr.found, r, c)) role = "found";
          const wv = s.wave ? s.wave(r, c) : 0;
          if (wv > 0.5) role = "found";
          const rc = role === "focus" ? P.coral : role === "compare" ? P.amber : role === "found" ? P.found : null;
          tint[r].push(rc); tintK[r].push(rc ? 0.42 : 0); edge[r].push(rc ?? P.edge);
          col[r].push(role === "focus" ? P.coralInk : role === "compare" ? P.amberInk : role === "found" ? P.foundInk : P.ink);
          const fresh = at === "fill" && cell && cell[0] === r && cell[1] === c;
          lit[r].push(Math.max(fresh ? 1 - ramp(since, 0.15, 0.7) : 0, role === "found" ? 0.6 : 0));
          sc[r].push(fresh ? lerp(0.6, 1, ramp(since, 0, 0.45, E.outBack)) : 1);
          vals[r].push(rows[r][c]); op[r].push(s.plaqueOp ?? 1);
        }
      }
      C.set(t, { vals, tint, tintK, plaqueEdge: edge, plaqueColor: col, lit, refDist: s.refDist ?? 9.5, scale: sc, op });
      Object.entries(arcs).forEach(([k, a]) => {
        const [r, c] = k.split(",").map(Number);
        const mine = cell && cell[0] === r && cell[1] === c && (at === "look" || at === "fill");
        const kk = mine ? (at === "look" ? ramp(since, 0.1, 0.45) : 1) : 0, o2 = mine ? (s.arcOp ?? 1) * (at === "fill" ? 1 - ramp(since, 0.5, 0.5) : 1) : 0;
        a[0].draw(kk, o2); a[1].draw(kk, o2);
      });
      const io = s.idxOp ?? 1;
      colL.forEach((el, c) => pin(W, el, [ctX(c), 0.1, ctZ(0) - 1.2], io, { refDist: s.refDist ?? 9.5 }));
      rowL.forEach((el, r) => pin(W, el, [ctX(0) - 1.25, 0.1, ctZ(r)], io, { refDist: s.refDist ?? 9.5 }));
    },
  };
}
export { E, ramp, win, lerp, clamp };
