// s01 "A wobbly wheel" (frame 0): the fair train 10 20 30 40 on its track; on "wobbly wheel" a coral "take out 30" pill
// rises over carriage 30 (the preset's target) and its coupling into it lights coral. Tara pipes up (s01b).
import { tag, pin, text, camRig } from "./lib.js";
import { fair, line1, mono } from "./fair.js";
import { setup, rig, X, TARGET, ramp, win } from "./del.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const take = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.4, 4.4, 17.0], look: [0.6, 1.2, 0] },
    { t: 0.2, pos: [1.0, 4.2, 16.0], look: [1.0, 1.2, 0], d: c("knows", 6) },
    { t: c("tara", 9) - 0.3, pos: [-0.6, 4.6, 16.4], look: [-0.4, 1.2, 0.4], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.75, storm: 0.08, aperture: 0.0006, bloom: 0.44 }); fr.set(t, { glow: 0.3, dark: 0.08 });
    const tt = c("tara"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.3 : 0;
    r.set(t, 0, { car: 1, nameOp: 0, annOp: 0, cmpOp: 0, dummyOp: 0,
      taraAt: { x: X("n0") - 2.2, y: hop, z: 2.4, face: 1, nameOp: 0 }, arjunAt: { x: X("n0") - 1.1, z: 2.7, face: -1, nameOp: 0 } });
    text(take, line1(P, `take out ${mono(TARGET, P.coralInk)}`, { size: 56, edge: P.coral }));
    pin(W, take, [X("n2"), 3.3, 0], win(t, c("wobbly") + 0.3, 1e9, 0.35), { refDist: 14, minPx: 48 });
  }
  return { W, frame };
}
