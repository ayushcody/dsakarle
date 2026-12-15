// s06 "Your turn": dusk at the fair, the full belt (frame 10) as a ring under the lanterns, behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Circular queue).
import { camRig } from "./lib.js";
import { setup, rig, LAST } from "./cq.js";
import { endCard, ramp, lerp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, bd, fr } = setup(ctx);
  const r = rig(W);
  const end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [3.0, 13.0, 14.6], look: [0.2, 0.0, 2.85] },
    { t: 0.2, pos: [0.0, 7.4, 18.5], look: [0.0, 1.2, 2.0], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.6, 1, dusk), storm: 0.25 * dusk, aperture: 0.0006, bloom: 0.55 }); bd.set(t, { glow: 0.8 }); fr.set(t, { glow: 0.9 });
    r.set(t, LAST, { curl: 1, wave: D.K + 0.2, notes: 0, nameOp: 0, taraAt: { x: -5.0, z: 4.6, face: 1 }, arjunAt: { x: 5.0, z: 4.6, face: -1 } });
    end(t);
  }
  return { W, frame };
}
