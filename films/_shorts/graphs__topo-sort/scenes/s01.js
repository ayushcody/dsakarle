// s01 "Six courses" (frame 0): morning in the valley. The trace's six courses as villages; its seven one-way roads draw
// themselves; the road 0 -> 1 pulses coral on "take this one first". Tara at the front left; her line.
import { setup, member, talk, camRig, ramp, win, E, G, D, ek } from "./gk.js";
import { pic } from "./tp.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 21 });
  const X = pic(W), tara = member(W, "Tara");
  const first = ek(D.edges[0]);
  const cam = camRig([
    { t: 0, pos: [0.4, 8.4, 15.6], look: [0.2, 0.3, -0.6] },
    { t: 0.1, pos: [-0.4, 9.6, 15.4], look: [-0.2, 0, -0.6], d: Math.max(3, c("first", 5)) },
    { t: c("tara", 8) - 0.3, pos: [-3.0, 7.4, 14.2], look: [-2.6, 0.6, 0.2], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.75, aperture: 0.0004, bloom: 0.5 }); bd.set(t, { cloudFade: 0.8 });
    const pulse = win(t, c("first"), c("tara") - 0.2, 0.4);
    X.set(t, 0, 9, { world: 1, houses: 1, glow: 0.15, lockOp: 0, badgeOp: 0,
      node: (n) => D.nodes.forEach((v, k) => (n[v.i] = { fade: ramp(t, 0.05 + 0.1 * k, 0.5, E.outBack), ...(pulse > 0.01 && (v.i === D.edges[0].a) ? { halo: pulse, haloColor: P.coral } : {}) })),
      edge: (e) => G.edges.forEach((g, k) => { const key = ek(g); e[key] = { p: ramp(t, 0.5 + 0.2 * k, 1.0, E.inOut), ...(key === first && pulse > 0.01 ? { color: P.coral, glow: 0.4 * pulse } : {}) }; }) });
    tara.set({ x: -5.6, z: 4.4, face: 1, nameOp: ramp(t, 0.6, 0.5), hop: talk(t, c("tara"), DUR) });
  }
  return { W, frame };
}
