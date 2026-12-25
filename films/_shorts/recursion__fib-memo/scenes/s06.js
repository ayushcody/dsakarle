// s06 "Your turn": dusk at the fair, the finished picture (frame 21: fib(5) = 5, memo 1 2 3 5) behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Memoization: never solve twice).
import { camRig } from "./lib.js";
import { setup } from "./fair.js";
import { rig, TZ, E, ramp } from "./memo.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, back, mood } = setup(ctx);
  const r = rig(W), end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [0, 3.1, 14.6], look: [0, 2.6, TZ] },
    { t: 0.2, pos: [1.4, 3.8, 16.4], look: [0, 2.8, TZ], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    mood({ sun: 0.5 + 0.3 * dusk, dusk: 0.6 * dusk, aperture: 0.0008, bloom: 0.42 });
    back.set(t, { glow: 0.3 + 0.4 * dusk });
    const back2 = ramp(t, 0.2, 0.8);
    r.set(t, D.frames.length - 1, { nameOp: 0, kOp: 0, treeOp: 1 - 0.85 * back2, resOp: 1 - back2 });
    end(t);
  }
  return { W, frame };
}
