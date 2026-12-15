// s03 "Three new letters" (frames 1-9), the first pass at full pace: is 'a' in the window? no: add it, length 1;
// 'b' is new: length 2; 'c' is new: length 3, the best so far (the set {a b c} in the counter).
import { camRig } from "./lib.js";
import { setup, valley, rig, hudRun, F } from "./sw.js";
import { fposAt, win } from "./cards.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const v = valley(W), r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0, 5.6, 13.4], look: [0, 0.9, 0] },
    { t: 0.2, pos: [-1.6, 5.2, 12.4], look: [-1.4, 0.9, 0.2], d: Math.max(3, c("f8", 6) - 0.4) },
    { t: c("f9", 9) - 0.4, pos: [-0.6, 5.6, 13.4], look: [-0.5, 0.9, 0.2], d: 2.4 },
  ]);
  const keys = [[0, 0], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((f) => [c("f" + f), f])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.22, aperture: 0.0005, bloom: 0.42 }); v.set(t);
    const fp = fposAt(t, keys, 0.5);
    r.set(t, fp);
    h(t, F[Math.round(fp)], { cntOp: win(t, 0.2, 1e9, 0.3) });
  }
  return { W, frame };
}
