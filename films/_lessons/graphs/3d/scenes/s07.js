// s07 "Spot the cycle": evening clouds roll in. Three roads change (1->4, 2->4, 3->5 fade; 2->3, 3->4, 5->3 draw) to
// the cycle track (data.js cycle, from data/cycle/trace.json), which runs at speed: 0, 1, 2 come out and the queue
// empties. SIGNATURE: the loop 3 -> 4 -> 5 -> 3 glows error red and a red bead runs round it; villages 3, 4, 5 red,
// '3 of 6 taken'. The impossible pair (two courses, an arrow each way, 'in 1' each) glows red beside it.
// Then one shot each of the other tracks' last frames: Dijkstra, Union-Find, Kruskal (data.js others).
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tara as mkTara } from "./lib.js";
import { setup, graphView, layout, docked, cardHtml, cap, counters, row, bead } from "./valley.js";
import { topo, frameAt } from "./run.js";
import D from "./data.js";

const F = D.cycle.frames;
const OLD = D.order.edges.map(([a, b]) => `${a}-${b}`), NEW = D.cycle.edges.map(([a, b]) => `${a}-${b}`);
const ALL = [...new Set([...OLD, ...NEW])];
const G = { directed: true, nodes: D.layout.order, edges: ALL.map((k) => { const [a, b] = k.split("-").map(Number); return { a, b }; }) };
const GONE = OLD.filter((k) => !NEW.includes(k)), ADDED = NEW.filter((k) => !OLD.includes(k));
const LOOP = ["3-4", "4-5", "5-3"];

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 71 });
  const pos = layout(G);
  const gv = graphView(W, G, { pos, houses: 2, locks: true, bend: { "5-3": -0.35, "3-5": 0.35 } });
  const pair = graphView(W, { directed: true, nodes: [{ i: 0, label: "0", col: 0, row: 0 }, { i: 1, label: "1", col: 1, row: 0 }], edges: [{ a: 0, b: 1 }, { a: 1, b: 0 }] }, { sx: 3.0, cx: 11.0, cz: 0.4, houses: 0, bend: { "0-1": 0.45, "1-0": 0.45 } });
  const others = ["dijkstra", "union-find", "kruskal"].map((k) => { const g = D.others[k].graph; return [k, graphView(W, g, { pos: layout(g, k === "union-find" ? { sx: 2.4, sz: 2.6 } : {}), houses: 0 })]; });
  const red = bead(W, P.error);
  const qRow = row(W, "queue"), oRow = row(W, "order"), cnt = counters(W), title = docked(W), pairCap = pill(W, "the impossible pair", { size: 46, color: P.error });
  const T = mkTara(W, { lantern: false });

  const run0 = c("run", 9), run1 = c("empty", 14);
  const FT = F.map((_, i) => lerp(run0, run1 - 0.4, i / (F.length - 1)));
  const sh = [c("dijkstra", 40), c("union", 44), c("kruskal", 47)];
  const cam = camRig([
    { t: 0, pos: [0.3, 9.8, 13.6], look: [0.3, 0, -0.9] },
    { t: 0.1, pos: [0.3, 10.0, 13.4], look: [0.3, 0, -0.9], d: 6 },
    { t: c("cycle", 24) - 0.6, pos: [3.6, 9.2, 10.8], look: [3.6, 0, -1.0], d: 2.0 },
    { t: c("pair", 29) - 0.5, pos: [7.6, 11.0, 13.4], look: [7.6, 0, -1.4], d: 2.0 },
    { t: sh[0] - 0.6, pos: [0, 9.6, 12.6], look: [0, 0, -1.2], d: 1.94 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const eve = ramp(t, 0, c("cycle", 24), E.inOut), clear = ramp(t, sh[0] - 1, 2);
    W.mood({ storm: 0.55 * eve * (1 - clear), sun: 0.15 + 0.35 * clear, aperture: 0.0003, bloom: 0.55 }); bd.set(t, { cloudFade: 1, dark: 0.6 * eve * (1 - clear) });
    const inOthers = t >= sh[0] - 0.3;
    const f = frameAt(FT, t), since = t - FT[f];
    const st = t >= run0 ? topo(P, F, f, since) : { node: {}, edge: {}, badge: {}, badgeColor: {}, lock: Object.fromEntries(F[0].indeg.map((d, i) => [i, d])), lockDrop: {} };
    if (t < run0) F[0].indeg.forEach((d, i) => (st.badge[i] = `in ${d}`));
    // three roads change: the old ones fade, the new ones draw
    const ch = ramp(t, c("change", 1.5), 1.0), dr = [c("three", 3), c("four", 5), c("back", 6.5)];
    GONE.forEach((k) => (st.edge[k] = { ...(st.edge[k] || {}), fade: 1 - ch, color: P.error, glow: 0.2 * (1 - ch) }));
    ADDED.forEach((k, i) => (st.edge[k] = { ...(st.edge[k] || {}), p: ramp(t, dr[i] - 0.2, 1.0), ...(t < run0 ? { color: P.coral, glow: 0.25 } : {}) }));
    // the signature: the loop glows red and a red bead runs round it
    const sig = ramp(t, c("cycle", 24) - 0.2, 0.8);
    if (sig > 0) LOOP.forEach((k) => (st.edge[k] = { color: P.error, glow: 0.3 + 0.5 * sig * (0.6 + 0.4 * Math.sin(t * 4)) }));
    const of = 1 - ramp(t, sh[0] - 0.4, 0.4);
    gv.set({ ...st, fade: of, houses: 1, glow: 0.5 * eve, t, refDist: 13, lockOp: 1 });
    if (sig > 0.01 && of > 0.01) {
      const u = ((((t - c("cycle", 24)) * 0.42) % 1) + 1) % 1, q = Math.floor(u * 3), k = u * 3 - q; // never negative: a throw froze the frame
      red.set(gv.roads[LOOP[q]].at(k), sig * of);
    } else red.set(null);
    // the impossible pair
    const pf = win(t, c("pair", 29), sh[0] - 0.4, 0.5);
    pair.set({ fade: pf, node: { 0: { tint: P.error, tintK: 0.7, halo: 1, haloColor: P.error }, 1: { tint: P.error, tintK: 0.7, halo: 1, haloColor: P.error } }, edge: { "0-1": { color: P.error, glow: 0.5 }, "1-0": { color: P.error, glow: 0.5 } }, badge: { 0: `in ${D.pair.indeg[0]}`, 1: `in ${D.pair.indeg[1]}` }, badgeColor: { 0: P.error, 1: P.error }, t, refDist: 12 });
    pin(W, pairCap, [11.0, 0.5, 2.1], pf, { refDist: 12 });
    // HUD: queue and order rows, the taken counter
    const fr = F[f], rows = win(t, run0 - 0.3, c("cycle", 24) - 0.6, 0.3);
    qRow(t >= run0 ? fr.queue : [], 520, 1040, rows, { hi: fr.queue.length ? { 0: P.indigo } : {} });
    oRow(t >= run0 ? fr.order : [], 1400, 1040, rows, { edge: P.rule });
    const taken = t >= run0 ? fr.order.length : 0;
    cnt([["taken", `${taken} of ${F[0].indeg.length}`, t > run1 ? P.error : P.ink]], win(t, run0, sh[0] - 0.5, 0.3), { y: 120, vsize: 72, edge: t > run1 ? P.error : P.rule });
    const cyc = win(t, c("cycle", 24), c("pair", 29), 0.3);
    title(cardHtml(P, `<div style="font-size:56px;font-weight:700;color:${P.error}">A cycle: no valid order</div>`, { edge: P.error, bw: 3 }), 960, 150, cyc);
    // the other three tracks: one shot each
    others.forEach(([k, g], i) => {
      const on = win(t, sh[i], i < 2 ? sh[i + 1] : DUR + 1, 0.35);
      const gr = D.others[k].graph, edge = {}, node = {};
      gr.edges.forEach((e) => { const r = e.role, kk = `${e.a}-${e.b}`; edge[kk] = r === "found" ? { color: P.found, glow: 0.3, weightOp: 1 } : r === "discarded" ? { fade: 0.25, weightOp: 1 } : { weightOp: 1 }; });
      Object.entries(gr.marks).forEach(([j, r]) => (node[j] = r === "found" ? { tint: P.found, tintK: 0.6 } : r === "visited" ? { tint: P.indigo, tintK: 0.4 } : {}));
      g.set({ fade: on, edge, node, badge: gr.badges, badgeColor: Object.fromEntries(Object.keys(gr.badges).map((j) => [j, P.foundInk])), t, refDist: 13 });
    });
    const lab = sh.map((s0, i) => win(t, s0, i < 2 ? sh[i + 1] : DUR + 1, 0.3));
    const li = lab.indexOf(Math.max(...lab));
    title._o = title._o || docked(W);
    title._o(cardHtml(P, `${cap(P, "another track, its own short")}<div style="font-size:56px;font-weight:700;color:${P.ink}">${D.others[["dijkstra", "union-find", "kruskal"][li]].label}</div>`, { edge: P.found, bw: 3 }), 960, 140, inOthers ? Math.max(...lab) : 0);
    T.set({ x: -8.0, z: 2.4, face: 1, scale: 1.45, fade: of, refDist: 11 });
  }
  return { W, frame };
}
