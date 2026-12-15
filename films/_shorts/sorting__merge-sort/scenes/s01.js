// s01 "Eight papers" (frame 0): morning on the school veranda. Tara's eight exam papers (the trace's nums
// 5 2 4 7 1 3 2 6) drop onto the long desk one by one; on "a lot to juggle" they wobble; Tara pipes up (s01b).
import { camRig } from "./lib.js";
import { setup, world, rig, E, ramp, clamp } from "./mrg.js";
import { speakHop } from "./cards.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W);
  const cam = camRig([
    { t: 0, pos: [-0.6, 3.0, 12.6], look: [-0.2, 1.1, 0] },
    { t: 0.1, pos: [0.0, 3.3, 14.6], look: [0.0, 1.1, 0], d: c("juggle", 6) },
    { t: c("tara", 10) - 0.6, pos: [-2.8, 2.6, 10.4], look: [-3.8, 1.0, 0.0], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.15 });
    const jt = c("juggle", 1e9), wob = clamp((t - jt) / 1.4) > 0 && t < jt + 1.4 ? Math.sin((t - jt) * 14) * (1 - (t - jt) / 1.4) : 0;
    r.set(t, 0, { bufOp: 0, ptrOp: 0, winOp: 0, lblOp: 0, idxOp: ramp(t, 1.2, 0.5),
      show: (i) => ramp(t, 0.05 + i * 0.09, 0.35),
      dy: (i) => (1 - E.outBack(clamp((t - 0.05 - i * 0.09) / 0.45))) * 1.4 + Math.abs(wob) * 0.12 * ((i % 2) ? 1 : 0.6),
      rz: (i) => wob * 0.08 * ((i % 2) ? 1 : -1),
      taraHop: speakHop(t, c("tara", 1e9)) });
  }
  return { W, frame };
}
