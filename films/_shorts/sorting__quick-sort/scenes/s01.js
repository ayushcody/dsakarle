// s01 "Where does five go?" (frame 0): morning on the veranda. Tara's eight papers (the trace's nums 4 7 1 6 2 8 3 5)
// drop onto the long desk; on "Take the last one" the last paper, 5, lifts and hovers; Tara pipes up (s01b).
import { camRig } from "./lib.js";
import { setup, world, rig, E, ramp, clamp, win } from "./qck.js";
import { speakHop } from "./cards.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W);
  const cam = camRig([
    { t: 0, pos: [-0.6, 3.0, 12.6], look: [-0.2, 1.1, 0] },
    { t: 0.1, pos: [0.0, 3.3, 14.6], look: [0.0, 1.1, 0], d: c("last", 6) },
    { t: c("last", 6) - 0.3, pos: [2.2, 2.8, 11.2], look: [2.6, 1.2, 0], d: 2.6 },
    { t: c("tara", 10) - 1.8, pos: [-1.4, 3.0, 13.0], look: [-1.6, 1.1, 0], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.15 });
    const lift = win(t, c("last", 1e9), 1e9, 0.6);
    r.set(t, 0, { ptrOp: 0, winOp: 0, lblOp: 0, idxOp: ramp(t, 1.2, 0.5),
      show: (i) => ramp(t, 0.05 + i * 0.09, 0.35),
      dy: (i) => (1 - E.outBack(clamp((t - 0.05 - i * 0.09) / 0.45))) * 1.4 + (i === 7 ? 0.7 * lift + Math.sin(t * 2.4) * 0.05 * lift : 0),
      taraHop: speakHop(t, c("tara", 1e9)) });
  }
  return { W, frame };
}
