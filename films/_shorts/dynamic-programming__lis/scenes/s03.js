// s03 "One stone" (frames 1-11): brisk first looks (1-6): 9 looks back at 10 and skips; 2 looks back at 10 and at 9 and
// skips both. Then stone 5 at full pace, one look per phrase (7-11): 10 not smaller, 9 not smaller, 2 is smaller; the
// trace's predict on frame 11 (can-extend), held 2.5 s into s04.
import { camRig } from "./lib.js";
import { setup, rig, hudRun, WIDE, NEAR, fposAt, cueKeys, ramp, win } from "./climb.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), h = hudRun(W);
  const cam = camRig([
    { t: 0, ...WIDE },
    { t: c("f7", 6) - 1.6, ...NEAR, d: 2.4 },
  ]);
  const K = cueKeys(c, 1, 11, 0);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.38 });
    const fp = fposAt(t, K, t < c("f7") - 0.2 ? 0.35 : 0.45);
    r.set(t, fp, {});
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0.3, c("p11") - 0.3, 0.3), cntOp: ramp(t, 0.2, 0.4), sumOp: win(t, c("f1") - 0.2, 1e9, 0.3),
      predict: { frame: 11, op: ramp(t, c("p11") - 0.2, 0.3), answered: false } });
  }
  return { W, frame };
}
