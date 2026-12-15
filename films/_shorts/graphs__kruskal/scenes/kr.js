// kr.js: the Kruskal short's picture (s01-s06). The trace's six villages and eight tracks with their weights, the
// sorted edge chips docked at the bottom (taken green, skipped red, the one considered coral) and the total / taken
// counter top right, all from the trace frame on screen. pave[k] are thicker paved roads laid over the taken tracks.
import { clamp, graphView, layout, row, road, dock, G, D, N, graphState, ek } from "./gk.js";

export const POS = layout(G);
export const SORTED = D.frames[0]["edges, cheapest first"];
export const keyOf = (chip) => { const [a, b] = chip.split(" ")[0].split("-").map(Number); return ek({ a, b }); };
export function frameAt(t, keys) { let k = keys[0][1], t0 = keys[0][0]; for (const [tk, f] of keys) if (t >= tk) { k = f; t0 = tk; } return { k, since: t - t0 }; }
export const CAMS = { pos: [0, 12.2, 15.6], look: [0, 0, 1.3] };

export function pic(W) {
  const P = W.P, gv = graphView(W, G, { pos: POS, houses: 2 });
  const chips = row(W, "edges, cheapest first"), cnt = dock(W);
  const pave = Object.fromEntries(D.edges.map((e) => [ek(e), road(W, POS[e.a], POS[e.b], { r: 0.17, color: P.found })]));
  return {
    gv, pave,
    /** s: {houses, glow, world (no state), weightOp, chipOp, cntOp, total (override), node/edge fns, paved {key: p}} */
    set(t, k, s = {}) {
      const F = D.frames[clamp(k, 0, N - 1)];
      const st = s.world ? { node: {}, edge: {}, badge: {}, badgeColor: {} } : graphState(P, F);
      if (s.edge) s.edge(st.edge, F);
      if (s.node) s.node(st.node, F);
      gv.set({ ...st, houses: s.houses ?? 0, glow: s.glow ?? 0.1, t, refDist: 13, badgeOp: 0, weightOp: s.weightOp ?? 1, fade: s.fade ?? 1 });
      Object.entries(pave).forEach(([key, r]) => { const p = s.paved?.[key] ?? 0; r.set({ p: Math.max(p, 0.001), fade: p > 0.002 ? 1 : 0, color: P.found, glow: 0.35 }); });
      const hi = {};
      SORTED.forEach((c, i) => { const r = F.er[keyOf(c)]; hi[i] = r === "found" ? P.found : r === "error" ? P.error : r === "discarded" ? P.ink3 : r === "focus" ? P.coral : undefined; });
      chips(SORTED.map((c) => c.replace(" (", "·").replace(")", "")), 960, 1050, s.chipOp ?? 0, { hi, cw: 178, size: 44, cap: 8, scale: 0.8 });
      cnt.set(`<div style="background:${P.raised};border:3px solid ${F.at === "done" ? P.found : P.rule};border-radius:18px;padding:10px 28px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
        <div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">total</div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:76px;font-weight:700;color:${F.at === "done" ? P.foundInk : P.ink};line-height:1.05">${s.total ?? F.vars.total}</div>
        <div style="font-size:34px;font-weight:600;color:${P.ink2}">${F.vars.taken} of ${D.input.n - 1} edges</div></div>`, 1880, 130, s.cntOp ?? 0, { ax: -100, ay: 0 });
      return F;
    },
  };
}
