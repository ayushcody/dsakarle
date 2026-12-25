// s03 "Down to the base" (frames 0-16, full pace): fib(5), fib(4), fib(3), fib(2) are called and miss (slots empty);
// fib(1) and fib(0) are base cases; fib(2) = 1 is saved in slot 2 (frame 12); fib(1) again; fib(3) = 2 into slot 3 (15).
// Frame 16: fib(4) asks fib(2) again: the trace's predict (in-memo), held 2.5 s into s04.
import { camRig } from "./lib.js";
import { setup } from "./fair.js";
import { rig, CAM_RUN, ramp, win } from "./memo.js";
import { hudRun } from "./run.js";
import { fposAt } from "./cards.js";

export default function create(ctx) {
  const { W, c, brow, back, DUR, mood } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [-0.4, 2.1, 11.2], look: [-0.4, 1.05, CAM_RUN.look[2]] },
    { t: 0.1, pos: CAM_RUN.pos, look: CAM_RUN.look, d: 2.6 },
    { t: 3.0, pos: [-0.4, 2.85, 13.7], look: [-0.4, 2.6, CAM_RUN.look[2]], d: Math.max(3, c("f16", 20) - 3.2) },
    { t: c("p16", 22) - 1.0, pos: [-0.4, 3.2, 14.6], look: [-0.4, 2.75, CAM_RUN.look[2]], d: 1.8 },
  ]);
  const K = [[0, 0], ...Array.from({ length: 16 }, (_, n) => [c("f" + (n + 1)), n + 1])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.3, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: 0 });
    const fp = fposAt(t, K, 0.5);
    r.set(t, fp, { cast: ramp(t, 0.2, 0.6), treeOp: ramp(t, 0, 0.4) });
    h(t, r.frame(fp), { ruleOp: win(t, 0.3, c("p16") - 0.4, 0.3), cntOp: ramp(t, 0.3, 0.4),
      predict: { frame: 16, op: ramp(t, c("p16") - 0.2, 0.3), answered: false } });
  }
  return { W, frame };
}
