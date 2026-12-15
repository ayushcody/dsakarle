// s02 "Dive, skip, return" (frame 0): the camera rises over the stones (now the Stage's graph: numbers 0-5, links as
// hedge paths); the plate pile appears at the right, captioned call stack; three rules land as named, in the Stage's
// words (anchors descend, skip, backtrack).
import { setup, chips, camRig, ramp, E } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";

export default function create(ctx) {
  const { W, DUR, brow, c, mood } = setup(ctx, { seed: 36, laneZ: 6.6 });
  const R = rig(W);
  const ch = chips(W, 3);
  const p0 = R.G.pos("n0");
  const cam = camRig([
    { t: 0, pos: [-4.4, 5.6, 10.4], look: [-2.4, 0.4, -0.8] },
    { t: 0.2, pos: [0.2, 10.4, 12.0], look: [0.2, 0.2, -2.0], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.8, { bloom: 0.5 });
    R.set(t, 0, { plateOp: ramp(t, c("stack", 9), 0.6), arjun: { x: p0[0] - 0.45, z: p0[2] - 0.5 } });
    ch(t, [[c("deeper", 3), "descend"], [c("skip", 5), "skip"], [c("return", 7), "backtrack"]], { y: 150, dy: 96 });
    void E;
  }
  return { W, frame };
}
