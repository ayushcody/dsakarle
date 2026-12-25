// s03 "One cell" (frames 2-16): close on the top-left corner. dp[1][1] (coral "?") compares A (row) with B (column); the
// cells it can read glow amber (2); different letters, so the arrows come from up and left and max(0, 0) = 0 is written
// (3): one cell at full pace. Then the camera pulls back and the fill runs faster, row by row (4-15, the step counter),
// to dp[2][4]: B against B (16), the trace's predict (match-or-max), held 2.5 s into s04.
import { camRig } from "./lib.js";
import { setup, rig, hudRun, view, fposAt, cueKeys, ramp, win, R, C } from "./table.js";
import { WIDE } from "./s02.js";
import D from "./data.js";

export const PRED = view(-1, -1, 2, C - 1, { fill: 0.52, up: 0.1 });
export default function create(ctx) {
  const { W, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), h = hudRun(W);
  const cam = camRig([
    { t: 0, ...WIDE },
    { t: 0.15, ...view(-1, -1, 1, 2, { fill: 0.6, up: 0.08 }), d: Math.max(2.4, c("f2", 2) + 0.4) },
    { t: c("faster", 9) - 0.3, ...WIDE, d: 2.6 },
    { t: c("f16", 14) - 1.4, ...PRED, d: 2.2 },
  ]);
  const K = cueKeys(c, 2, 16, 1);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.4 });
    const ff = t >= c("faster") - 0.1;
    const fp = fposAt(t, K, ff ? 0.3 : 0.5);
    r.set(t, fp, { refDist: 14 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f2") - 0.3, c("faster") - 0.2, 0.3), cntOp: ramp(t, 0.2, 0.4),
      sumOp: win(t, c("f2") - 0.1, c("faster") - 0.2, 0.3) + win(t, c("f16") - 0.1, 1e9, 0.3),
      stepOp: win(t, c("faster") - 0.1, c("f16") - 0.3, 0.3),
      predict: { frame: 16, op: ramp(t, c("p16") - 0.2, 0.3), answered: false } });
  }
  return { W, frame };
}
