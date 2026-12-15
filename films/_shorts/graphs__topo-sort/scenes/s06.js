// s06 "Your turn": dusk in the valley, the six courses in their line in the order 0 -> 5, every road an arc pointing
// forward in found-green, behind the end card: "Step through it yourself", Stage · Course order.
import { setup, endCard, camRig, ramp, E, lerp, graphView, village, G, D, LAST, ek } from "./gk.js";

const ORDER = LAST.vars.order;
const LX = (k) => (k - (ORDER.length - 1) / 2) * 2.9, LZ = 0.8;
const LPOS = Object.fromEntries(ORDER.map((v, k) => [v, [LX(k), LZ]]));
const RANK = Object.fromEntries(ORDER.map((v, k) => [v, k]));
const BEND = {}; let side = -1;
G.edges.forEach((e) => { const gap = RANK[e.b] - RANK[e.a]; if (gap > 1) { BEND[ek(e)] = side * (0.9 + 0.7 * (gap - 1)); side = -side; } });

export default function create(ctx) {
  const { W, P, DUR, brow, bd } = setup(ctx, { seed: 21 });
  const LG = graphView(W, { directed: true, nodes: D.nodes, edges: G.edges }, { pos: LPOS, houses: 2, bend: BEND }), end = endCard(W);
  const cam = camRig([{ t: 0, pos: [0, 12.6, 12.0], look: [0, 0, 0.4] }, { t: 0.2, pos: [-0.3, 13.0, 12.8], look: [0, 0, 0.4], d: 6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const k = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.9, 1.0, k), aperture: 0.0004, bloom: 0.6 }); bd.set(t, { cloudFade: 0.7 });
    LG.set({ node: Object.fromEntries(D.nodes.map((n) => [n.i, { tint: P.found, tintK: 0.85 }])), edge: Object.fromEntries(G.edges.map((g) => [ek(g), { color: P.found, glow: 0.2 }])), houses: 1, glow: lerp(0.6, 0.9, k), t, refDist: 13 });
    end(t);
  }
  return { W, frame };
}
