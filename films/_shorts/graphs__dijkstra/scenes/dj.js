// dj.js: the Dijkstra short's picture (s01-s06). The trace's six villages and seven roads with their lengths, the
// distance badges ('∞' until reached) and the dist row docked at the bottom, all from the trace frame on screen.
import { clamp, graphView, layout, row, pill, pin, text, G, D, N, graphState } from "./gk.js";

export const POS = layout(G);
/** The frame on screen at t from keys [[t0, frame], ...] and how long it has been up. */
export function frameAt(t, keys) { let k = keys[0][1], t0 = keys[0][0]; for (const [tk, f] of keys) if (t >= tk) { k = f; t0 = tk; } return { k, since: t - t0 }; }
/** s02: aimed further back, so the whole graph and its cost tags sit below the five-line rules card (the dist row docks top right, beside the card). */
export const CAM_RULES = { pos: [0.4, 13.6, 15.6], look: [0.4, 0, -4.1] };
export const ROW_RULES = { x: 1860, y: 120, ax: -100, ay: 0, cw: 84 };
export const CAMS = { pos: [0, 11.6, 15.8], look: [0, 0, -0.5] };

export function pic(W) {
  const P = W.P, gv = graphView(W, G, { pos: POS, houses: 2, badgeDx: 0.2, badgeDz: -1.15 });
  const dRow = row(W, "dist · node 0 to 5");
  // cost badges: behind a top-row village, in front of a bottom-row one, so they never sit on a road or its length
  const rows = D.nodes.map((n) => n.row), mid = (Math.min(...rows) + Math.max(...rows)) / 2;
  const tags = Object.fromEntries(D.nodes.map((n) => [n.i, { el: pill(W, "", { size: 44, font: "mono", color: P.ink, style: `border:3px solid ${P.teal}` }), dz: n.row > mid ? 1.35 : -1.35 }]));
  return {
    gv,
    /** s: {houses, glow, world (no state), badgeOp, weightOp, rowOp, node/edge override fns} */
    set(t, k, s = {}) {
      const F = D.frames[clamp(k, 0, N - 1)];
      const st = s.world ? { node: {}, edge: {}, badge: F.badges, badgeColor: {} } : graphState(P, F);
      const bOp = s.badgeOp ?? 1;
      D.nodes.forEach((n) => { const g = tags[n.i], b = st.badge[n.i], [x, z] = POS[n.i];
        text(g.el, `<span style="font-family:Inter,sans-serif;font-weight:600;color:${P.ink3}">cost</span> <span style="color:${st.badgeColor[n.i] ?? P.ink}">${b}</span>`);
        pin(W, g.el, [x, 0.35, z + g.dz], b === undefined ? 0 : bOp * (s.fade ?? 1), { refDist: 13 }); });
      st.badge = {};
      if (s.edge) s.edge(st.edge, F);
      if (s.node) s.node(st.node, F);
      gv.set({ ...st, houses: s.houses ?? 0, glow: s.glow ?? 0.1, t, refDist: 13, badgeOp: s.badgeOp ?? 1, weightOp: s.weightOp ?? 1, fade: s.fade ?? 1 });
      const done = F.at === "finish";
      const hi = done ? Object.fromEntries(F.dist.map((_, i) => [i, P.found])) : F.at === "update" ? { [F.vars.v]: P.amber } : {};
      dRow(F.dist, s.row?.x ?? 960, s.row?.y ?? 1045, s.rowOp ?? 0, { ax: s.row?.ax, ay: s.row?.ay, hi, edge: done ? P.found : P.rule, capColor: done ? P.foundInk : undefined, cw: s.row?.cw ?? 96 });
      return F;
    },
  };
}
