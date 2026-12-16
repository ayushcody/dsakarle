// s06 "Watch it run: course order": the Stage's main track (data.js order.frames, from data/order/trace.json, all 21
// frames) on Tara's six courses. Locks on each village gate count its indegree (with the page's badge 'in 2'); the
// queue and the order dock at the bottom. Taking a node lights it coral, its road glows amber and is erased, a lock falls,
// a freed node joins the queue (indigo). Predict pause on trace frame 9: 'Does 4 join the queue now?' (answer: it still
// waits). Ends on found green: order 0 1 2 3 4 5.
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, graphView, layout, docked, cardHtml, cap, counters, row } from "./valley.js";
import { topo, frameAt } from "./run.js";
import D from "./data.js";

const F = D.order.frames;
const G = { directed: true, nodes: D.layout.order, edges: D.order.edges.map(([a, b]) => ({ a, b })) };

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 61 });
  const pos = layout(G);
  const gv = graphView(W, G, { pos, houses: 2, locks: true });
  const qRow = row(W, "queue"), oRow = row(W, "order"), step = docked(W), q = docked(W), cnt = counters(W);
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const pIn = pill(W, "indegree = locks", { size: 48, color: P.amberInk });

  const FT = [0.2, c("zero", 9), c("front", 11), c("road1", 15), c("joins1", 17), c("two", 19), c("same", 20),
    c("take1", 23), c("frees", 24), c("back", 26),
    c("drops", 41), c("take2", 45), c("erase2", 46), c("free4", 47),
    c("take3", 55), c("five1", 56), c("take4", 57.5), c("five0", 58.5), c("join5", 60), c("take5", 61), c("all", 62)];
  const pk0 = c("road14", 28), ans = c("no", 39);
  const cam = camRig([
    { t: 0, pos: [0.3, 10.6, 14.6], look: [0.3, 0, -0.9] },
    { t: 0.1, pos: [0, 10.8, 15.0], look: [0, 0, -0.9], d: 5 },
    { t: c("four", 6) - 0.3, pos: [0, 10.8, 15.0], look: [0, 0, -0.9], d: 1.8 },
    { t: c("zero", 9) - 0.3, pos: [0, 10.8, 15.0], look: [0, 0, -0.9], d: 1.8 },
    { t: c("take2", 45) - 0.3, pos: [0, 10.8, 15.0], look: [0, 0, -0.9], d: 1.8 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.2, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.6 });
    const f = frameAt(FT, t), fr = F[f], since = t - FT[f];
    const st = topo(P, F, f, since);
    // the predict pause: the road 1 -> 4 glows coral, node 4 ringed, while the question hangs
    const pk = win(t, pk0, ans + 1.2, 0.3);
    if (pk > 0.01 && f === 9) { st.edge["1-4"] = { color: P.coral, glow: 0.4 * pk }; st.node[4] = { ...(st.node[4] || {}), halo: pk, haloColor: P.coral }; }
    if (fr.at === "finish") Object.keys(st.edge).forEach((k) => (st.edge[k] = { color: P.found, glow: 0.2, fade: 0.8 }));
    gv.set({ ...st, houses: 1, glow: 0.1, t, refDist: 13 });
    const done = fr.at === "finish";
    qRow(fr.queue, 520, 1040, ramp(t, c("zero", 9) - 0.4, 0.3), { hi: fr.queue.length ? { 0: P.indigo } : {} });
    oRow(fr.order, 1400, 1040, ramp(t, c("front", 11) - 0.4, 0.3), { hi: done ? Object.fromEntries(fr.order.map((_, i) => [i, P.found])) : fr.at === "pop" ? { [fr.order.length - 1]: P.coral } : {}, edge: done ? P.found : P.rule, capColor: done ? P.foundInk : undefined });
    // what this step does, docked top (hidden while the question is up)
    let line = "";
    if (fr.at === "indegree") line = `count the arrows in`;
    else if (fr.at === "seed") line = `no locks: 0 joins the queue`;
    else if (fr.at === "pop") line = `take <span style="color:${P.coralInk}">${fr.u}</span>, add it to the order`;
    else if (fr.at === "drop") line = `erase ${fr.u} → ${fr.v}: ${fr.v} has ${fr.indeg[fr.v]} ${fr.indeg[fr.v] === 1 ? "lock" : "locks"}`;
    else if (fr.at === "ready") line = `${fr.v} is free: joins the back`;
    else if (done) line = `order: ${fr.order.join(" ")}`;
    step(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:650;color:${done ? P.foundInk : P.ink}">${line}</div>`, { edge: done ? P.found : P.rule, pad: "10px 32px" }), 960, 96, pk < 0.05 ? ramp(t, 0.4, 0.3) : 0);
    const a = ramp(t, ans, 0.4);
    const opt = (s, good) => `<div style="font-size:46px;font-weight:600;margin-top:6px;color:${a > 0.5 ? (good ? P.foundInk : P.ink3) : P.ink}">${a > 0.5 && good ? "answer: " : ""}${s}</div>`;
    q(cardHtml(P, `<div style="font-size:56px;font-weight:700;color:${P.coralInk}">Pause. Does 4 join the queue?</div>${opt("yes, it joins now", false)}${opt("no, it still waits", true)}`, { edge: P.coral, bw: 3 }), 960, 96, pk);
    pin(W, pIn, [pos[4][0], 0.6, pos[4][1] + 2.1], win(t, c("indeg", 4), c("zero", 9) - 0.3, 0.3), { refDist: 10 });
    const hop = 0.13 * Math.max(0, Math.sin((t - c("tara", 50)) * 7)) * win(t, c("tara", 50), c("tara", 50) + 1.3, 0.2);
    T.set({ x: -7.0, z: 3.2, face: 1, scale: 1.45, fade: 1, refDist: 11, hop });
    A.set({ x: 7.2, z: 3.2, face: -1, scale: 1.45, fade: 1, refDist: 11 });
  }
  return { W, frame };
}
