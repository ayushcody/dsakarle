// s03 "The first dead end" (frames 1-18, full pace): row 0 col 0 safe, queen down (2); row 1 (3): col 0 attacked, same
// column (4-5); col 1 attacked, same diagonal (6-7); col 2 safe (8-9). Row 2 (10): all four columns attacked (11-18).
// The trace's predict on frame 18 (backtrack-or-continue), held 2.5 s into s04.
import { camRig } from "./lib.js";
import { setup, world, rig, hudRun, fposAt, ramp, win } from "./qns.js";
import { CAMB } from "./s02.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, ...CAMB },
    { t: 0.2, pos: [-0.3, 7.3, 9.8], look: [-0.15, 0.1, -0.1], d: c("f9", 8) },
    { t: c("f10", 9) - 0.2, pos: [0.2, 7.5, 10.0], look: [0.1, 0.1, -0.1], d: 2.4 },
  ]);
  const K = [[0, 0], ...Array.from({ length: 18 }, (_, i) => [c("f" + (i + 1)), i + 1])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.34 });
    const fp = fposAt(t, K, 0.3);
    r.set(t, fp, { allGreen: 0 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f1") - 0.3, c("p18") - 0.3, 0.3), cntOp: ramp(t, c("f1") - 0.3, 0.4),
      predict: { frame: 18, op: ramp(t, c("p18") - 0.2, 0.3), answered: false } });
  }
  return { W, frame };
}
