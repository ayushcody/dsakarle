// s03 "The first pass" (frames 1-5, full pace): pivot 5 (coral, frame 1); 4 is less and stays at slot 0, i moves on (2);
// 7 is not less, it waits on the big side (3); 1 is less and swaps with 7 (4); 6 is not less (5). The trace's predict on
// frame 5 (swap-or-not: j lands on 2 next), held 2.5 s into s04.
import { camRig } from "./lib.js";
import { setup, world, rig, fposAt, ramp, win } from "./qck.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0, 4.4, 12.4], look: [0, 0.9, 0.6] },
    { t: 0.1, pos: [-0.8, 4.0, 11.0], look: [-0.8, 0.95, 0.6], d: c("f4", 6) },
    { t: c("f5", 8) - 0.4, pos: [0.2, 4.2, 11.4], look: [0.2, 0.95, 0.6], d: 2.2 },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.2 });
    const fp = fposAt(t, K, 0.75);
    r.set(t, fp, { cast: 0 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f1") - 0.3, c("p5") - 0.4, 0.3), cntOp: ramp(t, c("f1"), 0.4),
      predict: { frame: 5, op: ramp(t, c("p5") - 0.2, 0.3), answered: false } });
  }
  return { W, frame };
}
