// s01 "The cheapest way" (frame 0): morning in the valley. Six villages fade up and the trace's seven roads draw themselves,
// each with its length pill. Tara stands by village 0 (the source); on her line the road 0-1 (length 4) glows coral.
import { setup, member, talk, camRig, ramp, win, E, G, D, ek } from "./gk.js";
import { pic, POS } from "./dj.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 31 });
  const X = pic(W), tara = member(W, "Tara");
  const src = D.input.src, [sx, sz] = POS[src], hop = ek(D.edges[0]);
  const cam = camRig([
    { t: 0, pos: [0.4, 8.6, 15.8], look: [0.2, 0.3, -0.6] },
    { t: 0.1, pos: [-0.4, 9.8, 15.6], look: [-0.2, 0, -0.6], d: Math.max(3, c("tara", 7) - 0.4) },
    { t: c("tara", 7) - 0.3, pos: [sx + 1.6, 7.0, sz + 10.4], look: [sx + 2.0, 0.4, sz - 0.8], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.75, aperture: 0.0004, bloom: 0.5 }); bd.set(t, { cloudFade: 0.8 });
    const pulse = win(t, c("tara"), DUR + 1, 0.4);
    X.set(t, 0, { world: 1, houses: 1, glow: 0.15, badgeOp: 0, weightOp: ramp(t, c("length"), 0.5),
      node: (n) => D.nodes.forEach((v, k) => (n[v.i] = { fade: ramp(t, 0.05 + 0.1 * k, 0.5, E.outBack), ...(v.i === src ? { halo: ramp(t, c("zero"), 0.5), haloColor: P.teal } : {}) })),
      edge: (e) => G.edges.forEach((g, k) => { const key = ek(g); e[key] = { p: ramp(t, 0.4 + 0.18 * k, 1.0, E.inOut), weightOp: ramp(t, c("length") + 0.1 * k, 0.4), ...(key === hop && pulse > 0.01 ? { color: P.coral, glow: 0.4 * pulse } : {}) }; }) });
    tara.set({ x: sx + 0.3, z: sz + 2.1, face: 1, nameOp: ramp(t, 0.6, 0.5), hop: talk(t, c("tara"), DUR) });
  }
  return { W, frame };
}
