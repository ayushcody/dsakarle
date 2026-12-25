// s06 "Your turn": the stones at dusk with the arcs, the end card over them: "Step through it yourself",
// Stage · Jump game: how far can you reach? (the track's label on the site).
import { setup, endCard, camRig, ramp, lerp, E } from "./tk.js";
import { rig, arcs } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, mood } = setup(ctx);
  const R = rig(W), AR = arcs(W);
  const end = endCard(W);
  const cam = camRig([
    { t: 0, pos: [-0.4, 4.8, 13.6], look: [-0.4, 1.2, -0.4] },
    { t: 0.2, pos: [0.0, 6.0, 16.0], look: [0.0, 1.6, -1.0], d: 6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, lerp(0.8, 0.9, ramp(t, 0, 3, E.inOutSine)), { bloom: 0.55 });
    R.set(t, D.frames.length - 1, { winOp: 0.5 });
    AR.set(t, [[0, 1], [1, 1], [2, 1]]);
    end(t);
  }
  return { W, frame };
}
