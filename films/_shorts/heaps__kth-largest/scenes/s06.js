// s06 "Your turn": night at the clinic, lamps lit; the podium (frame 15, the 4 found-green) behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (K-th largest).
import { camRig } from "./lib.js";
import { setup, world, rig, E, ramp } from "./kl.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, bd } = setup(ctx);
  const set = world(W, bd), r = rig(W), end = endCard(W, D.label);
  const cam = camRig([
    { t: 0, pos: [0.6, 2.8, 12.4], look: [0.4, 1.9, 0.4] },
    { t: 0.2, pos: [1.2, 3.6, 14.6], look: [0.3, 2.2, 0.2], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    set(t, { sun: 0.7 + 0.15 * dusk, glow: 0.6 + 0.4 * dusk, door: 0.6 * dusk });
    r.set(t, D.frames.length - 1, { podium: 1, green: 1, ansOp: 0, kOp: 0, nameOp: 0 });
    end(t);
  }
  return { W, frame };
}
