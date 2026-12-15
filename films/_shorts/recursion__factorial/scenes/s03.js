// s03 "Down the stack" (frames 0-8, full pace): fact(4) is called (note 1); 4 <= 1 is false (1); fact(3) (2), 3 <= 1
// false (3); fact(2) (4), false (5); fact(1) (6), four notes deep; 1 <= 1 is true (7); the base case returns 1 and its
// note tears off (8). The trace's predict on frame 8 (returns: what does fact(2) return?), held 2.5 s into s04.
import { camRig } from "./lib.js";
import { setup, world, rig, hudRun, fposAt, ramp, win } from "./fct.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0.0, 1.95, 9.2], look: [0.0, 1.2, 1.0] },
    { t: 0.1, pos: [0.0, 1.8, 8.5], look: [0.0, 1.3, 1.0], d: Math.max(3, c("f4", 8) - 0.1) },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.22 });
    const fp = fposAt(t, K, 0.7);
    r.set(t, fp, { nameOp: 0, cast: 1 - ramp(t, 0, 0.6) });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0.2, c("p8") - 0.4, 0.3), cntOp: ramp(t, 0.2, 0.4),
      predict: { frame: 8, op: ramp(t, c("p8") - 0.2, 0.3), answered: false } });
  }
  return { W, frame };
}
