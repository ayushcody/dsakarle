// s01 "Five signposts" (frame 0): morning in the valley. The trace's five villages fade up and its five two-way roads draw
// themselves (0-1, 0-2, 1-3, 2-3, 3-4); the roads pulse on "both ways"; a blank wooden signpost rises by each village on
// "signpost". Tara at the front left; her line.
import { setup, member, talk, camRig, ramp, win, E, lerp, G, D, ek } from "./gk.js";
import { pic, signposts, POS, MID } from "./adj.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 12 });
  const X = pic(W), S = signposts(W), tara = member(W, "Tara");
  const cam = camRig([
    { t: 0, pos: [MID[0] + 0.4, 7.2, 13.6], look: [MID[0] + 0.2, 0.4, -0.4] },
    { t: 0.1, pos: [MID[0] - 0.2, 8.4, 13.2], look: [MID[0], 0.2, -0.2], d: Math.max(3, c("sign", 6)) },
    { t: c("tara", 9) - 0.3, pos: [MID[0] - 1.6, 6.4, 12.0], look: [MID[0] - 1.0, 0.8, 0.2], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.75, aperture: 0.0004, bloom: 0.5 }); bd.set(t, { cloudFade: 0.8 });
    const pulse = win(t, c("both", 2), c("both", 2) + 1.6, 0.4);
    X.set(t, 0, { world: 1, houses: 1, glow: 0.15, listOp: 0,
      node: (n) => D.nodes.forEach((v, k) => (n[v.i] = { ...(n[v.i] || {}), fade: ramp(t, 0.05 + 0.12 * k, 0.5, E.outBack) })),
      edge: (e) => G.edges.forEach((g, k) => { const key = ek(g); e[key] = { ...(e[key] || {}), fade: 1, p: ramp(t, 0.5 + 0.18 * k, 1.0, E.inOut), color: pulse > 0.01 ? P.coral : undefined, glow: 0.35 * pulse }; }) });
    S.forEach((s, k) => s.set({ fade: ramp(t, c("sign", 5) + 0.12 * k, 0.5, E.outBack), labelOp: 0 }));
    tara.set({ x: MID[0] - 4.6, z: 3.0, face: 1, nameOp: ramp(t, 0.6, 0.5), hop: talk(t, c("tara", 9), DUR) });
    void POS; void lerp;
  }
  return { W, frame };
}
