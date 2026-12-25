// s01 "Count the crates" (frame 0): the fair train 3 5 8 2 on its track, each number its crates of mangoes. On "only
// move from one carriage to the next" the couplings light coral one after another; Tara asks for the total (s01b) and
// a "total ?" pill rises over the train.
import { tag, pin, text, camRig } from "./lib.js";
import { fair, line1, mono } from "./fair.js";
import { setup, rig, X, ramp, win, clamp } from "./trav.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const ask = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.4, 4.2, 16.4], look: [-0.6, 1.3, 0] },
    { t: 0.2, pos: [-0.6, 4.0, 15.6], look: [-0.2, 1.2, 0], d: c("only", 6) },
    { t: c("tara", 9) - 0.3, pos: [-0.2, 4.6, 16.4], look: [0.2, 1.3, 0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.85, storm: 0.05, aperture: 0.0006, bloom: 0.42 }); fr.set(t, { glow: 0.15, dark: 0.04 });
    const lh = clamp((t - c("only") - 0.2) / 0.45, 0, 4.2);
    const tt = c("tara"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.3 : 0;
    r.set(t, 0, { car: 1, linkHot: lh, nameOp: 0, chipOp: 0,
      taraAt: { x: X(0) - 2.4, y: hop, z: 2.2, face: 1, nameOp: 0 }, arjunAt: { x: X(0) - 1.3, z: 2.5, face: -1, nameOp: 0 } });
    text(ask, line1(P, `total crates: ${mono("?", P.coralInk)}`, { size: 56, edge: P.coral }));
    pin(W, ask, [X(1.5), 3.4, 0], win(t, c("tara") + 0.3, 1e9, 0.35), { refDist: 14, minPx: 48 });
  }
  return { W, frame };
}
