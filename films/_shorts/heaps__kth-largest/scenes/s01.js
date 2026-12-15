// s01 "The fourth largest" (frame 0): evening at the clinic; the trace's nine cards drop onto the cork board one by
// one as they are named; Tara asks her line (s01b).
import { camRig } from "./lib.js";
import { setup, world, rig, E, ramp, clamp } from "./kl.js";
import { speakHop } from "./cards.js";

export default function create(ctx) {
  const { W, DUR, brow, bd, c } = setup(ctx);
  const set = world(W, bd), r = rig(W);
  const T = ["n0", "n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8"].map((k, i) => c(k, 0.1 + i * 0.4));
  const cam = camRig([
    { t: 0, pos: [-1.0, 2.7, 12.0], look: [-0.9, 2.45, 0] },
    { t: 0.1, pos: [-0.5, 2.8, 11.6], look: [-0.5, 2.5, 0], d: Math.max(4, c("tara", 8) - 0.2) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.55, glow: 0.4 });
    r.set(t, 0, { ghost: 0, kOp: 0, sshow: (i) => clamp(ramp(t, 0.1 + i * 0.09, 0.4, E.outBack)), slabel: (i) => ramp(t, T[i] - 0.1, 0.25), taraX: -4.5, taraZ: 0.7, taraHop: speakHop(t, c("tara", 1e9)), arjunOp: 0 });
  }
  return { W, frame };
}
