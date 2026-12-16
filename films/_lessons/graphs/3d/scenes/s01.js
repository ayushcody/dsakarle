// s01 "Which course first?" (cold open): morning in the valley. Six villages, numbered 0-5 (the order track's six
// courses, data.js layout.order), no roads yet. Sticky notes from the rules (data.js order.edges): village 4 'needs 1, 2',
// village 5 'needs 3, 4'. Tara asks; the docked question stays open. Then the impossible pair: two villages whose
// dashed arrows point at each other, a red '?'. Title 'Graphs'.
import { E, ramp, win, lerp, clamp, camRig, pin, pill, note, tara as mkTara } from "./lib.js";
import { setup, graphView, layout, docked, cardHtml, cap, title as mkTitle } from "./valley.js";
import { hud } from "./lib.js";
import D from "./data.js";

const G = { directed: true, nodes: D.layout.order, edges: [] };
const needs = (v) => D.order.edges.filter(([a, b]) => b === v).map(([a]) => a);

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 11 });
  const pos = layout(G);
  const gv = graphView(W, G, { pos, houses: 2 });
  const pair = graphView(W, { directed: true, nodes: [{ i: 0, label: "?", col: 0, row: 0 }, { i: 1, label: "?", col: 1, row: 0 }], edges: [{ a: 0, b: 1 }, { a: 1, b: 0 }] }, { sx: 3.2, cx: 11.6, cz: 0.2, houses: 2, bend: { "0-1": 0.45, "1-0": 0.45 } });
  const sticky = [4, 5].map((v) => pill(W, `needs ${needs(v).join(", ")}`, { size: 56, font: "hand", color: "#6B4604", style: `background:#FFE9A8;border:2px solid ${P.amber};transform-origin:center` }));
  const pFirst = pill(W, "take this one first", { size: 56, font: "hand", color: "#6B4604", style: `background:#FFE9A8;border:2px solid ${P.amber}` });
  const T = mkTara(W, { lantern: false });
  const q = docked(W), q2 = docked(W), ttl = mkTitle(W, "Graphs");

  const cam = camRig([
    { t: 0, pos: [0, 7.4, 14.6], look: [0, 0.2, -0.8] },
    { t: 0.1, pos: [-0.3, 9.2, 15.2], look: [-0.3, 0, -0.8], d: 6 },
    { t: c("c4", 9) - 0.4, pos: [-0.2, 9.4, 15.0], look: [-0.2, 0, -0.8], d: 2.2 },
    { t: c("tara", 15) - 0.3, pos: [-1.2, 9.4, 15.4], look: [-1.2, 0, -0.8], d: 2.0 },
    { t: c("harder", 21) - 0.2, pos: [7.2, 8.2, 12.6], look: [7.4, 0, -0.6], d: 2.2 },
    { t: c("title", 28) - 0.4, pos: [4.4, 9.4, 14.4], look: [4.4, 0, -1.6], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const day = ramp(t, 0, DUR, E.linear);
    W.mood({ sun: lerp(0.75, 0.45, day), aperture: 0.0004, bloom: 0.5 }); bd.set(t, { cloudFade: 0.8 });
    const node = {};
    D.layout.order.forEach((n, k) => (node[n.i] = { fade: ramp(t, 0.05 + k * 0.12, 0.5, E.outBack), numOp: ramp(t, c("numbered", 3) - 0.2 + k * 0.08, 0.3) }));
    const r4 = win(t, c("c4", 9), c("tara", 15), 0.3), r5 = win(t, c("c5", 11), c("tara", 15), 0.3);
    if (r4 > 0.01) { node[4] = { ...node[4], tint: P.amber, tintK: 0.6 * r4, halo: r4, haloColor: P.amber }; needs(4).forEach((a) => (node[a] = { ...node[a], tint: P.indigo, tintK: 0.45 * r4 })); }
    if (r5 > 0.01) { node[5] = { ...node[5], tint: P.amber, tintK: 0.6 * r5, halo: r5, haloColor: P.amber }; }
    gv.set({ node, houses: 1, glow: 0.15, t, refDist: 13 });
    // sticky notes on 4 and 5; 'take this one first' flutters over the valley
    [4, 5].forEach((v, k) => {
      const [x, z] = pos[v], on = win(t, c(k ? "c5" : "c4", 9 + 2 * k), c("harder", 21) - 0.3, 0.3);
      pin(W, sticky[k], [x + 0.2, 1.25 + 0.05 * Math.sin(t * 2 + k), z - 0.2], on, { refDist: 11, scale: lerp(0.8, 1, ramp(t, c(k ? "c5" : "c4", 9), 0.4, E.outBack)) });
    });
    pin(W, pFirst, [0, 1.6, -3.2], win(t, c("rule", 6), c("c4", 9) - 0.1, 0.3), { refDist: 12 });
    // the impossible pair: dashed-looking arrows both ways (drawn on), red question
    const pr = win(t, c("two", 23) - 0.3, DUR + 1, 0.5);
    pair.set({ fade: pr, p: ramp(t, c("two", 23), 1.2), node: { 0: { tint: P.error, tintK: 0.5, halo: pr, haloColor: P.error }, 1: { tint: P.error, tintK: 0.5, halo: pr, haloColor: P.error } }, edge: { "0-1": { color: P.error, glow: 0.3 }, "1-0": { color: P.error, glow: 0.3 } }, houses: 1, t, refDist: 12 });
    // Tara at the near edge with her list; she hops on her line
    const hop = 0.12 * Math.max(0, Math.sin((t - c("tara", 15)) * 7)) * win(t, c("tara", 15), c("tara", 15) + 1.3, 0.2);
    T.set({ x: -7.0, z: 3.2, face: 1, scale: 1.55, fade: 1, refDist: 10, hop });
    q(cardHtml(P, `<div style="font-size:56px;font-weight:700;color:${P.ink}">Which course <span style="color:${P.coralInk}">first</span>?</div>`, { edge: P.coral, bw: 3 }), 960, 110, win(t, c("tara", 15), c("harder", 21) - 0.2, 0.4));
    q2(cardHtml(P, `<div style="font-size:54px;font-weight:700;color:${P.ink}">Two courses that <span style="color:${P.error}">need each other</span>?</div>`, { edge: P.error, bw: 3 }), 960, 110, win(t, c("two", 23), c("title", 28) - 0.3, 0.4));
    hud(ttl, 960, 120, win(t, c("title", 28), DUR + 1, 0.6), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, c("title", 28), 2, E.out)) });
  }
  return { W, frame };
}
