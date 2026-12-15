// s01 "Pave the valley" (frame 0): morning; six villages fade up and the trace's eight dirt tracks draw themselves,
// each with its price pill. Tara stands by village 0 and looks across.
import { setup, member, talk, camRig, ramp, E, G, D, ek } from "./gk.js";
import { pic, POS } from "./kr.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 51 });
  const X = pic(W), tara = member(W, "Tara");
  const [sx, sz] = POS[0];
  const cam = camRig([
    { t: 0, pos: [0.6, 8.4, 15.4], look: [0.4, 0.3, -0.6] },
    { t: 0.1, pos: [-0.4, 9.6, 15.2], look: [-0.2, 0, -0.4], d: Math.max(3, c("tara", 8) - 0.4) },
    { t: c("tara", 8) - 0.3, pos: [sx + 2.6, 7.2, sz + 10.2], look: [sx + 3.0, 0.4, sz - 0.6], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.75, aperture: 0.0004, bloom: 0.5 }); bd.set(t, { cloudFade: 0.8 });
    X.set(t, 0, { world: 1, houses: 1, glow: 0.15,
      node: (n) => D.nodes.forEach((v, k) => (n[v.i] = { fade: ramp(t, 0.05 + 0.1 * k, 0.5, E.outBack) })),
      edge: (e) => G.edges.forEach((g, k) => (e[ek(g)] = { p: ramp(t, 0.4 + 0.16 * k, 1.0, E.inOut), weightOp: ramp(t, c("price") + 0.1 * k, 0.4) })) });
    tara.set({ x: sx + 0.2, z: sz + 2.2, face: 1, nameOp: ramp(t, 0.6, 0.5), hop: talk(t, c("tara"), DUR) });
    void P;
  }
  return { W, frame };
}
