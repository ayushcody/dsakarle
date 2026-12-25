// s03 "Fill the window" (frames 1-4), the first pass at full pace: Arjun (right) adds 2, 1, 5 (the + pops, the window
// sum 2, 3, 8), then the window is full and 8 is the first best (frame 4, record).
import { camRig } from "./lib.js";
import { setup, valley, rig, hudRun, F } from "./sw.js";
import { fposAt, win } from "./cards.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const v = valley(W), r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0, 4.9, 11.4], look: [0, 0.9, 0] },
    { t: 0.2, pos: [-1.2, 4.6, 10.6], look: [-1.0, 0.9, 0.2], d: Math.max(3, c("f3", 6) - 0.4) },
    { t: c("f4", 9) - 0.4, pos: [-0.4, 5.0, 11.6], look: [-0.3, 0.9, 0.2], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0005, bloom: 0.42 }); v.set(t);
    const fp = fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3], [c("f4"), 4]], 0.7);
    r.set(t, fp);
    h(t, F[Math.round(fp)], { cntOp: win(t, 0.2, 1e9, 0.3) });
  }
  return { W, frame };
}
