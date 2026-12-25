// s01 "Biggest first" (frame 0): morning on the veranda. Tara's six papers (the trace's nums 4 10 3 5 1 7) drop onto
// the desk; on "the biggest first" the 10 lifts; Tara pipes up (s01b).
import { camRig } from "./lib.js";
import { setup, world, rig, E, ramp, clamp, win } from "./hp.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W);
  const big = D.nums.indexOf(Math.max(...D.nums));
  const cam = camRig([
    { t: 0, pos: [-0.4, 2.4, 9.6], look: [-0.1, 1.1, 0] },
    { t: 0.1, pos: [0.0, 2.8, 12.4], look: [0.0, 1.2, 0], d: c("tara", 8) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.15 });
    const lift = win(t, c("big", 1e9), 1e9, 0.6);
    r.set(t, 0, { treeOp: 0, winOp: 0, lblOp: 0, idxOp: ramp(t, 1.2, 0.5),
      show: (i) => ramp(t, 0.05 + i * 0.1, 0.35),
      dy: (i) => (1 - E.outBack(clamp((t - 0.05 - i * 0.1) / 0.45))) * 1.4 + (i === big ? 0.7 * lift + Math.sin(t * 2.4) * 0.05 * lift : 0),
      taraHop: speakHop(t, c("tara", 1e9)) });
  }
  return { W, frame };
}
