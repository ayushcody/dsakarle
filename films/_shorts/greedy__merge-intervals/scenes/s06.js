// s06 "Your turn": the three merged blocks in the lane at nightfall, the end card over them: "Step through it
// yourself", Stage · Merge intervals: sort, then sweep (the track's label on the site).
import { setup, endCard, camRig, ramp, lerp, E } from "./tk.js";
import { rig } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, mood } = setup(ctx);
  const R = rig(W);
  const end = endCard(W);
  const cam = camRig([
    { t: 0, pos: [0.4, 6.4, 14.6], look: [0.4, 1.4, -2.0] },
    { t: 0.2, pos: [0.0, 7.0, 17.6], look: [0.0, 1.8, -2.4], d: 6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, lerp(0.84, 0.85, ramp(t, 0, 3, E.inOutSine)), { bloom: 0.55 });
    R.set(t, D.frames.length - 1, { rowOp: 0, srcOp: 0 });
    end(t);
  }
  return { W, frame };
}
