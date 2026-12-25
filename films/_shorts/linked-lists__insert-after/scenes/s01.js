// s01 "A late carriage" (frame 0): the fair train 10 20 30 40 on its track; the late carriage 25 (the preset's value)
// rolls up on a siding in front of the gap after 20, with an "after 20" pill. Tara pipes up (s01b).
import { tag, pin, text, camRig } from "./lib.js";
import { fair, line1, mono } from "./fair.js";
import { setup, rig, POS, SX, SZ, E, ramp, win, lerp } from "./ins.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const after = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.0, 4.6, 17.6], look: [-0.6, 1.2, 0.8] },
    { t: 0.2, pos: [-0.4, 4.4, 16.6], look: [-0.4, 1.1, 0.8], d: c("nobody", 6) },
    { t: c("tara", 9) - 0.3, pos: [-1.2, 4.8, 16.4], look: [-1.2, 1.2, 0.8], d: 3.0 },
  ]);
  const V = D.preset.value;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.9, storm: 0.04, aperture: 0.0006, bloom: 0.42 }); fr.set(t, { glow: 0.05, dark: 0.02 });
    const roll = ramp(t, 0.3, 3.2, E.out);
    const tt = c("tara"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.3 : 0;
    r.set(t, 0, { car: 1, nameOp: 0, annOp: 0, newAt: { x: lerp(SX - 7.5, SX, roll), z: SZ },
      taraAt: { x: POS.n0 - 1.6, y: hop, z: 2.9, face: 1, nameOp: 0 }, arjunAt: { x: POS.n0 - 0.5, z: 3.2, face: -1, nameOp: 0 } });
    text(after, line1(P, `${mono(V.value, P.coralInk)} joins after ${mono(V.values[V.pos], P.coralInk)}`, { size: 54, edge: P.coral }));
    pin(W, after, [SX, 3.3, SZ], win(t, c("after") + 0.2, 1e9, 0.35), { refDist: 14, minPx: 48 });
  }
  return { W, frame };
}
