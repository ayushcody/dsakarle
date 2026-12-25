// s06 "Your turn": the four flagged islands in the flooded field at dusk, the end card over them:
// "Step through it yourself", Stage · Number of islands: flood fill (the track's label on the site).
import { setup, endCard, camRig, ramp, lerp, E } from "./tk.js";
import { field } from "./run.js";

export default function create(ctx) {
  const { W, DUR, brow, mood } = setup(ctx, { seed: 44, laneZ: 6.6 });
  const fl = field(W);
  const end = endCard(W);
  const cam = camRig([
    { t: 0, pos: [1.0, 9.0, 11.4], look: [0.0, 0.4, -2.2] },
    { t: 0.2, pos: [-0.4, 9.4, 12.0], look: [-0.6, 0.2, -1.6], d: 6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, lerp(0.7, 0.95, ramp(t, 0, 3, E.inOutSine)), { bloom: 0.55 });
    fl.set(t, { isl: () => 1 });
    end(t);
  }
  return { W, frame };
}
