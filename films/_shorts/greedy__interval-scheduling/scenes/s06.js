// s06 "Your turn": the day lane at golden hour with the three kept meetings, the end card over it:
// "Step through it yourself", Stage · Meetings: earliest end first (the track's label on the site).
import { setup, endCard, camRig, ramp, lerp, E } from "./tk.js";
import { rig } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, mood } = setup(ctx);
  const R = rig(W);
  const end = endCard(W);
  const cam = camRig([
    { t: 0, pos: [0.6, 5.0, 12.8], look: [0.4, 1.2, -1.2] },
    { t: 0.2, pos: [0.0, 6.4, 16.4], look: [0.0, 1.6, -2.0], d: 6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, lerp(0.7, 0.85, ramp(t, 0, 3, E.inOutSine)), { bloom: 0.55 });
    R.set(t, D.frames.length - 1, { rowOp: 0 });
    end(t);
  }
  return { W, frame };
}
