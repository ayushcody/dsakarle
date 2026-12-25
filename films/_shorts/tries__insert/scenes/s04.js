// s04 "Share the road" (frames 11-19): car starts back at the root (11); the trace's predict on frame 11 (is there
// already an edge for c?), held 2.5 s; the answer: reuse it. Frames 12-19: car walks the c and a roads that cat built
// (teal, no new node: the counter stays 4), only r is created (amber), stepped onto and ringed; nodes 5.
import { camRig } from "./lib.js";
import { setup, rig, ramp, win } from "./ins.js";
import { hudRun } from "./run.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const r = rig(W, { seed: 9 }), h = hudRun(W);
  const K = [[0, 10], ...Array.from({ length: 9 }, (_, n) => [c("f" + (n + 11)), n + 11])];
  for (let i = 1; i < K.length; i++) K[i][0] = Math.max(K[i][0], K[i - 1][0] + 0.3);
  const cam = camRig([
    { t: 0, pos: [-1.2, 14.6, 11.7], look: [-1.2, 0, -0.3] },
    { t: 0.2, pos: [-1.5, 14.2, 11.4], look: [-1.5, 0, -0.4], d: Math.max(3, c("p11", 4)) },
    { t: c("f12", 8) + 0.2, pos: [-1.7, 14.4, 11.6], look: [-1.7, 0, -0.3], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const { f, Fr } = r.set(t, { K, mode: 1, mood: 0.4 });
    const pk = win(t, c("p11") - 0.2, c("f12") + 2.4, 0.3);
    h(t, Fr, f, { ruleOp: 1 - pk, cntOp: 1, lowOp: 1, predict: { op: pk, answered: t >= c("f12") } });
    void ramp;
  }
  return { W, frame };
}
