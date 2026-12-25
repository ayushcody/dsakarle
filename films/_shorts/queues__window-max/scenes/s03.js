// s03 "Watch it run" (frames 1-5), the first pass at full pace: push 1 (frame 1), 3 arrives and 1 lifts off the back
// (frame 2), push 3 (frame 3), -1 waits behind it (frame 4), the window is full: the front holds the max, 3 (frame 5).
import { camRig } from "./lib.js";
import { setup, rig, F } from "./wm.js";
import { hudRun } from "./run.js";
import { fposAt, win } from "./cards.js";

export default function create(ctx) {
  const { W, DUR, brow, bd, fr, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0, 7.6, 13.8], look: [0, 1.0, 1.6] },
    { t: 0.3, pos: [-1.6, 7.0, 12.6], look: [-1.4, 1.0, 1.6], d: Math.max(3, c("f4", 8) - 0.5) },
    { t: c("f5", 12) - 0.6, pos: [-0.8, 7.4, 13.2], look: [-0.7, 1.0, 1.6], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.45, aperture: 0.0006, bloom: 0.47 }); bd.set(t, { glow: 0.1 }); fr.set(t, { glow: 0.2 });
    const fp = fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3], [c("f4"), 4], [c("f5"), 5]], 0.8);
    r.set(t, fp);
    h(t, F[Math.round(fp)], { ruleOp: win(t, c("f1") - 0.3, 1e9, 0.3), outOp: win(t, 0.3, 1e9, 0.3) });
  }
  return { W, frame };
}
