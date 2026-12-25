// s04 "Swap or stop?" (frames 4-8): 7 (i) against its smaller child 3 (frame 4): the trace's predict on frame 4
// (swap-or-stop), held 2.5 s; the answer (5): swap, 7 sinks to index 2; its one child 9 (6, 7) is bigger, so 7 stays (8).
import { camRig } from "./lib.js";
import { setup, world, rig, bp, bl, fposAt, ramp, win } from "./pop.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: bp(), look: bl() },
    { t: 0.1, pos: bp(0.6, 0), look: bl(0.6), d: c("f5", 6) },
    { t: c("f6", 9) - 0.3, pos: bp(1.2, -0.4), look: bl(1.2, -0.05), d: 2.6 },
  ]);
  const K = [[0, 3], ...[4, 5, 6, 7, 8].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.58, door: 0.3, sign: 1 });
    const fp = fposAt(t, K, 0.6);
    r.set(t, fp, { nameOp: 0 });
    const f = D.frames[Math.round(fp)];
    const pend = c("f5") + 2.2;
    h(t, f, { ruleOp: Math.max(win(t, 0.2, c("p4") - 0.4, 0.3), ramp(t, pend + 0.3, 0.3)), cntOp: 1,
      predict: { frame: 4, op: win(t, c("p4") - 0.2, pend, 0.3), answered: t > c("f5") } });
  }
  return { W, frame };
}
