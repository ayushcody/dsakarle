// s01 "Two trains" (frame 0): evening at the fair; train A (1 3 5) on the back track, train B (2 4 6) on the front
// track, the empty main line between them. On "one long train" a coral pill rises over the main line. Tara pipes up.
import { tag, pin, text, camRig } from "./lib.js";
import { fair, line1 } from "./fair.js";
import { setup, rig, slot, ZM, ramp, win } from "./merge.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -10, tents: 5 });
  const r = rig(W);
  const goal = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-2.4, 9.6, 18.4], look: [-2.6, 0.5, -1.0] },
    { t: 0.2, pos: [-3.0, 9.8, 17.4], look: [-3.0, 0.4, -0.9], d: c("tara", 7) },
    { t: c("tara", 8) - 0.2, pos: [-3.2, 10.6, 17.0], look: [-3.2, 0.2, -0.8], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.72, storm: 0.08, aperture: 0.0005, bloom: 0.44 }); fr.set(t, { glow: 0.35, dark: 0.08 });
    const hop = (t0) => (t > t0 && t < t0 + 0.6 ? Math.sin(Math.PI * (t - t0) / 0.6) * 0.3 : 0);
    r.set(t, 0, { car: 1, nameOp: 0, cmpOp: 0, tailOp: 0, dummyOp: 0, nullMOp: 0, taraHop: hop(c("tara")), arjunHop: hop(c("arjun")) });
    text(goal, line1(P, `one train, <span style="color:${P.coralInk}">in order</span>`, { size: 52, edge: P.coral }));
    pin(W, goal, [slot(3.4), 1.0, ZM], win(t, c("long") + 0.2, 1e9, 0.35), { refDist: 14, minPx: 48 });
  }
  return { W, frame };
}
