// s03 "The first group" (frames 1-7, full pace): take 1, explore, take 2, explore, take 3, explore; every number is
// decided, so a copy of the path [1,2,3] is saved at the first dead end (frame 7). The trace's predict on frame 7
// (what-unchoose-does), held 2.5 s into s04.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, ramp, win } from "./sub.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, back, mood, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0, 14.6, 12.2], look: [0, 0, -1.0] },
    { t: 0.1, pos: [-2.0, 13.6, 10.6], look: [-2.0, 0, -2.2], d: Math.max(3, c("f6", 5)) },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5, 6, 7].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.28, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: 0 });
    const fp = fposAt(t, K, 0.7);
    r.set(t, fp, { rows: 1 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f1") - 0.4, c("p7") - 0.4, 0.3), cntOp: ramp(t, c("f1"), 0.4),
      predict: { frame: 7, op: ramp(t, c("p7") - 0.2, 0.3), answered: false } });
  }
  return { W, frame };
}
