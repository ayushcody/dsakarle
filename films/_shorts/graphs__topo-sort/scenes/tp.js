// tp.js: the Course-order short's picture (s01-s06). The trace's six courses as villages with one-way roads, padlocks on
// each gate (one per arrow in: the frame's indegree, via the lesson's run.js topo()), the page's 'in 2' badges, and the
// queue and order rows docked at the bottom, all from the trace frame on screen.
import { E, ramp, win, lerp, clamp, graphView, layout, row, G, D, N } from "./gk.js";
import { topo } from "./run.js";

export const POS = layout(G);
/** The trace frames in the shape run.js topo() reads (indeg from the page's badges, roles = edge roles). */
export const TF = D.frames.map((f) => ({ ...f, indeg: D.nodes.map((n) => +String(f.badges[n.i]).replace(/\D+/g, "")), roles: f.er, v: f.vars.v, u: f.vars.u }));
/** The frame on screen at t from keys [[t0, frame], ...] (each key switches at its time) and how long it has been up. */
export function frameAt(t, keys) { let k = keys[0][1], t0 = keys[0][0]; for (const [tk, f] of keys) if (t >= tk) { k = f; t0 = tk; } return { k, since: t - t0 }; }

export function pic(W, o = {}) {
  const P = W.P, gv = graphView(W, G, { pos: POS, houses: 2, locks: true });
  const qRow = row(W, "queue"), oRow = row(W, "order");
  return {
    gv,
    /** s: {houses, glow, lockOp, badgeOp, rowsOp, world (roads full, no state), roadP, node/edge override fns} */
    set(t, k, since = 9, s = {}) {
      const fr = TF[clamp(k, 0, N - 1)];
      const st = s.world ? { node: {}, edge: {}, badge: {}, badgeColor: {}, lock: {}, lockDrop: {} } : topo(P, TF, clamp(k, 0, N - 1), since);
      if (s.world) TF[0].indeg.forEach((d, i) => (st.lock[i] = d));
      fr.indeg.forEach((d, i) => (st.badge[i] = `in ${d}`));
      const done = fr.at === "finish";
      if (done && !s.world) Object.keys(st.edge).forEach((e) => (st.edge[e] = { color: P.found, glow: 0.2, fade: 0.8 }));
      if (s.edge) s.edge(st.edge, fr);
      if (s.node) s.node(st.node, fr);
      gv.set({ ...st, houses: s.houses ?? 0, glow: s.glow ?? 0.1, t, refDist: 13, lockOp: s.lockOp ?? 1, badgeOp: s.badgeOp ?? 1, fade: s.fade ?? 1, p: s.roadP });
      const ro = s.rowsOp ?? 0;
      qRow(fr.vars.queue, 560, 1045, ro, { hi: fr.vars.queue.length ? { 0: P.indigo } : {} });
      oRow(fr.vars.order, 1360, 1045, ro, { hi: done ? Object.fromEntries(fr.vars.order.map((_, i) => [i, P.found])) : fr.at === "pop" ? { [fr.vars.order.length - 1]: P.coral } : {}, edge: done ? P.found : P.rule, capColor: done ? P.foundInk : undefined });
      return fr;
    },
  };
}
export { E, ramp, win, lerp };
