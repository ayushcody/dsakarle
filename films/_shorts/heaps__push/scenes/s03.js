// s03 "First pushes" (frames 1-9, full pace): 5 flies from the column into slot 0 (1) and settles (2); 3 lands in slot 1
// (3), compares with its parent 5 (4), they swap (5), 3 settles at the root (6); 8 lands in slot 2 (7) under 3 (8): the
// trace's predict on frame 8 (swap-or-stop), held 2.5 s; the answer (9): stop, 8 stays.
import { camRig } from "./lib.js";
import { setup, world, rig, bp, bl, fposAt, ramp, win } from "./push.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: bp(0, 1.6, 0.2), look: bl(0, -0.2) },
    { t: 0.2, pos: bp(0.6, -0.4), look: bl(0.6, 0.15), d: Math.max(3, c("f4", 6) - 0.4) },
    { t: c("f7", 12) - 0.3, pos: bp(1.0, -0.6), look: bl(1.0, 0.15), d: 2.6 },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => [c("f" + k), k])];
  const pend = c("f9", 30) + 1.6;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.46 });
    const fp = fposAt(t, K, 0.6);
    r.set(t, fp, { nameOp: 0 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: Math.max(win(t, 0.2, c("p8") - 0.4, 0.3), ramp(t, pend + 0.3, 0.3)), cntOp: ramp(t, 0.2, 0.4),
      predict: { frame: 8, op: win(t, c("p8") - 0.2, pend, 0.3), answered: t > c("f9") } });
  }
  return { W, frame };
}
