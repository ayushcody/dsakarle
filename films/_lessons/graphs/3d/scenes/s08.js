// s08 "Try every order?": left, a flicker of the 720 orders of six flags (data.js naive.sample: every 36th permutation),
// each checked against the arrows (red x or green tick), with 'orders to try 720', 'valid 5', then '10 courses: 3,628,800'.
// Right, the six villages with every road erased once in one tidy pass: 'steps 13 = 6 nodes + 7 edges'. The cost docks
// at the bottom: 'time O(V + E), space O(V + E)'; a V x V matrix grid fades in for the last line.
import { E, ramp, win, lerp, clamp, camRig, pin, pill } from "./lib.js";
import { setup, graphView, layout, docked, cardHtml, cap, counters, row } from "./valley.js";
import D from "./data.js";

const N = D.naive;
const G = { directed: true, nodes: D.layout.order, edges: D.order.edges.map(([a, b]) => ({ a, b })) };
const fmt = (n) => n.toLocaleString("en-US");

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 81 });
  const pos = layout(G, { sx: 1.55, sz: 1.75, cx: 2.7, cz: -0.2 });
  const gv = graphView(W, G, { pos, houses: 0, size: 72 });
  const flick = docked(W), cntL = counters(W), cntR = counters(W), cost = docked(W), mat = docked(W);

  const kahn0 = c("kahn", 15), steps = c("steps", 20);
  const cam = camRig([
    { t: 0, pos: [0, 8.4, 12.0], look: [0, 0, -1.6] },
    { t: 0.1, pos: [0, 8.6, 11.6], look: [0, 0, -1.6], d: 8 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.25, aperture: 0.0003, bloom: 0.4 }); bd.set(t, { cloudFade: 0.6 });
    // left: the flicker of orders, faster and faster
    const fl0 = c("why", 0.4), fl1 = kahn0 - 0.4;
    const u = clamp((t - fl0) / Math.max(0.1, fl1 - fl0));
    const k = Math.floor(Math.pow(u, 1.4) * 60) % N.sample.length, s = N.sample[k];
    const good = t > c("five", 6) && t < c("ten", 9) ? N.good[Math.floor((t - c("five", 6)) * 1.5) % N.good.length] : null;
    const show = good ? { p: good, ok: true } : s;
    const cell = (v) => `<div style="width:78px;height:78px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:54px;font-weight:700;color:${P.ink};background:${P.raised};border:2px solid ${show.ok ? P.found : P.error}">${v}</div>`;
    flick(cardHtml(P, `${cap(P, "try an order")}<div style="display:flex;gap:8px;align-items:center;margin-top:8px">${show.p.map(cell).join("")}<div style="width:70px;font-size:64px;font-weight:800;color:${show.ok ? P.found : P.error}">${show.ok ? "✓" : "✗"}</div></div>`, { pad: "14px 26px" }), 70, 420, win(t, fl0, DUR + 1, 0.3), { ax: 0 });
    const tried = Math.min(N.orders, Math.round(lerp(1, N.orders, clamp((t - fl0) / Math.max(0.1, c("ways", 3) + 1 - fl0)))));
    const rowsL = [["orders to try", fmt(tried), P.ink]];
    if (t > c("five", 6)) rowsL.push(["valid", N.valid, P.foundInk]);
    if (t > c("ten", 9)) rowsL.push(["10 courses", fmt(N.orders10), P.error]);
    cntL(rowsL, win(t, fl0, DUR + 1, 0.3), { x: 70, y: 620, ax: 0, vsize: 64, minW: 360 });
    // right: Kahn's one pass, each node taken once, each road erased once
    const pass = clamp((t - kahn0) / 4.5);
    const edge = {}, node = {};
    G.edges.forEach((e, i) => { const p = (i + 1) / (G.edges.length + 1); edge[`${e.a}-${e.b}`] = pass > p ? { color: P.found, glow: 0.2 } : {}; });
    D.order.result.forEach((v, i) => { if (pass > i / N.V) node[v] = { tint: P.found, tintK: 0.6 }; });
    gv.set({ edge, node, houses: 0, t, refDist: 11, fade: ramp(t, 0.1, 0.5) });
    cntR([["steps", `${N.kahn}`, P.foundInk], ["= nodes + edges", `${N.V} + ${N.E}`, P.ink2]], win(t, Math.max(kahn0 + 4.6, c("steps", 20) - 0.3), DUR + 1, 0.3), { x: 1850, y: 120, vsize: 64, minW: 340, edge: P.found });
    cost(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">time <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">O(V + E)</span> · space <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">O(V + E)</span></div>`, { edge: P.coral, bw: 3 }), 960, 1040, win(t, c("time", 24), DUR + 1, 0.4), { ay: -100 });
    // a V x V table, pale, for the last line
    const mk = win(t, c("table", 29), DUR + 1, 0.4);
    const grid = [...Array(6)].map(() => `<div style="display:flex;gap:4px">${[...Array(6)].map(() => `<div style="width:30px;height:30px;border-radius:4px;background:${P.sunken};border:1px solid ${P.edge}"></div>`).join("")}</div>`).join(`<div style="height:4px"></div>`);
    mat(cardHtml(P, `${cap(P, "matrix: V × V cells")}<div style="margin-top:8px;display:inline-block">${grid}</div>`, { pad: "12px 24px" }), 960, 110, mk, { ax: -50 });
  }
  return { W, frame };
}
