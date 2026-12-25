// s03 "Build the heap" (frames 1-5, full pace): i on 3 (index 2, coral) and its only child 7 (indigo) (1); they swap,
// 3 sinks (2); next parent up, 10 at index 1 (3); its bigger child is 5 (4): the trace's predict on frame 4
// (swap-or-stop), held 2.5 s; the answer (5): stop, 10 stays.
import { camRig } from "./lib.js";
import { setup, world, rig, fposAt, ramp, win } from "./hp.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0, 3.5, 13.2], look: [0, 3.25, 0] },
    { t: 0.1, pos: [0.8, 3.4, 12.2], look: [0.8, 3.25, 0], d: c("f3", 6) },
    { t: c("f3", 6) - 0.2, pos: [-0.8, 3.4, 12.2], look: [-0.8, 3.25, 0], d: 2.6 },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.2 });
    const fp = fposAt(t, K, 0.75);
    r.set(t, fp, { cast: 0 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0.2, c("p4") - 0.4, 0.3), cntOp: ramp(t, 0.2, 0.4),
      predict: { frame: 4, op: win(t, c("p4") - 0.2, 1e9, 0.3), answered: t > c("f5") } });
  }
  return { W, frame };
}
