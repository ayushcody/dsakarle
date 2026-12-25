// s06 "Your turn": dusk at the fair, the row with its winners in green (frame 26) behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Window maximum (deque)).
import { camRig } from "./lib.js";
import { setup, rig, LAST, N, X } from "./wm.js";
import { endCard, ramp, lerp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, bd, fr } = setup(ctx);
  const r = rig(W);
  const end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [5.4, 5.6, 12.6], look: [0.0, 0.9, 1.2] },
    { t: 0.2, pos: [0.0, 6.4, 16.5], look: [0.0, 1.6, 0.5], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.65, 1, dusk), storm: 0.25 * dusk, aperture: 0.0006, bloom: 0.55 }); bd.set(t, { glow: 0.8 }); fr.set(t, { glow: 0.9 });
    r.set(t, LAST, { wave: N + 1, nameOp: 0, arjunAt: { x: X(N - 1) + 0.9, z: -1.2, face: -1 } });
    end(t);
  }
  return { W, frame };
}
