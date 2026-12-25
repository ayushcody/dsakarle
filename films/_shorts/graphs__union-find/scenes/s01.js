// s01 "Six villages" (frame 0): morning, six villages in a row across the valley, no roads between them: each on its
// own. Tara stands at the front; on her line villages 4 and 1 ring coral with a "?" pill between them.
import { setup, member, talk, camRig, ramp, win, E, D, pill, pin, text, mono } from "./gk.js";
import { pic } from "./uf.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 41 });
  const X = pic(W), tara = member(W, "Tara"), q = pill(W, "", { size: 60, weight: 800, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const p1 = X.posAt(0, 1), p4 = X.posAt(0, 4);
  const cam = camRig([
    { t: 0, pos: [0.4, 7.6, 13.6], look: [0.2, 0.3, -0.8] },
    { t: 0.1, pos: [-0.4, 8.8, 14.0], look: [-0.2, 0.2, -0.6], d: Math.max(3, c("tara", 6) - 0.4) },
    { t: c("tara", 6) - 0.3, pos: [0.3, 8.6, 13.4], look: [0.3, 0.3, -0.2], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.75, aperture: 0.0004, bloom: 0.5 }); bd.set(t, { cloudFade: 0.8 });
    const ask = win(t, c("tara"), DUR + 1, 0.4);
    X.set(t, 0, { houses: 1, glow: 0.15, marks: 0, arrowOp: 0,
      node: (i) => ({ fade: ramp(t, 0.1 + 0.15 * i, 0.5, E.outBack), ...((i === 1 || i === 4) && ask > 0.01 ? { halo: ask, haloColor: P.coral } : {}) }) });
    text(q, `${mono("1", P.coralInk, 60)} connected to ${mono("4", P.coralInk, 60)} ?`);
    pin(W, q, [(p1[0] + p4[0]) / 2, 0.6, p1[1] + 1.7], ask, { refDist: 13 });
    tara.set({ x: 1.0, z: 3.0, face: 1, nameOp: ramp(t, 0.6, 0.5), hop: talk(t, c("tara"), DUR) });
    void D;
  }
  return { W, frame };
}
