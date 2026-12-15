// s03 "One cell" (frames 2-10): close on the top-left corner. dp[1][1] (coral "?") compares h (row) with r (column); its
// three neighbours glow amber: diagonal 0, up 1, left 1 (2); different letters, so 1 + min(0, 1, 1) = 1 is written with an
// arrow from the diagonal: a replace (3), one cell at full pace. Then faster (4-9, the step counter) to dp[2][2]: o
// against o (10), the trace's predict (copy-or-edit), held 2.5 s into s04.
import { camRig } from "./lib.js";
import { setup, rig, hudRun, view, fposAt, cueKeys, ramp, win, R, C } from "./table.js";
import { WIDE } from "./s02.js";
import { sign } from "./sign.js";
import D from "./data.js";

export const PRED = view(-1, -1, 2, C - 1, { fill: 0.52, up: 0.1 });
export default function create(ctx) {
  const { W, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), h = hudRun(W), sg = sign(W);
  const cam = camRig([
    { t: 0, ...WIDE },
    { t: 0.15, ...view(-1, -1, 1, 2, { fill: 0.6, up: 0.08 }), d: Math.max(2.4, c("f2", 2) + 0.4) },
    { t: c("faster", 9) - 0.3, ...WIDE, d: 2.6 },
    { t: c("f10", 12) - 1.4, ...PRED, d: 2.2 },
  ]);
  const K = cueKeys(c, 2, 10, 1);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.4 });
    const ff = t >= c("faster") - 0.1;
    const fp = fposAt(t, K, ff ? 0.3 : 0.5);
    sg.set(t, { refDist: 9 });
    r.set(t, fp, { refDist: 14 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f2") - 0.3, c("faster") - 0.2, 0.3), cntOp: ramp(t, 0.2, 0.4),
      sumOp: win(t, c("f2") - 0.1, c("faster") - 0.5, 0.3) + win(t, c("f10") + 0.05, 1e9, 0.3),
      stepOp: win(t, c("faster") + 0.1, c("f10") - 0.6, 0.3),
      predict: { frame: 10, op: ramp(t, c("p10") - 0.2, 0.3), answered: false } });
  }
  return { W, frame };
}
