// s06 "Your turn": dusk at the fort, Tara on top of 7 and the finished pillars behind the end card (frame 34): "Step
// through it yourself" with the Stage track named exactly as on the site (LIS: the longest climb).
import { camRig } from "./lib.js";
import { setup, rig, E, ramp } from "./climb.js";
import { climbAt } from "./s05.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [0.6, 3.5, 13.8], look: [0.6, 2.1, 0.8] },
    { t: 0.2, pos: [1.6, 4.2, 16.0], look: [0.6, 2.4, 0.8], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    world(t, { sun: 0.55 + 0.2 * dusk, dusk: 0.2 + 0.5 * dusk, torches: 0.15 + 0.7 * dusk, glow: 0.4 * dusk });
    const cl = climbAt(100, 0);
    r.set(t, D.frames.length - 1, { ta: { x: cl.x, y: cl.y, z: cl.z, face: 1, nameOp: 0 }, ar: { face: -1, nameOp: 0 } });
    end(t);
  }
  return { W, frame };
}
