// s06 "Your turn": golden hour at the stall, the call tree all returned (frame 11, found-green) behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Factorial: the call stack).
import { camRig } from "./lib.js";
import { setup, world, rig, E, ramp } from "./fct.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W), end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [0.2, 1.85, 9.0], look: [0.2, 1.3, 1.0] },
    { t: 0.2, pos: [1.0, 2.5, 11.2], look: [0.0, 1.6, -0.4], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    set(t, { sun: 0.5 + 0.25 * dusk, dusk: 0.6 * dusk, lamps: 0.3 + 0.6 * dusk });
    r.set(t, D.frames.length - 1, { green: D.n - 1, chipOp: 0, nameOp: 0, lblOp: 0, treeOp: 1 - ramp(t, 0, 0.8), taraOp: 0 });
    end(t);
  }
  return { W, frame };
}
