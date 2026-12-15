// s04 "Fast-forward" (frames 12-30): the predict's answer, held 2.5 s: yes, 2 < 5, an arc from 2 to 5 and dp of 5 becomes
// max(1, 1 + 1) = 2 (12). Then the rest fast-forwards, one cue per frame on the spoken words, with the step counter: 3
// extends 2 (dp 2); 7 extends 2, then 5 (dp 3), and 3 cannot beat that (30).
import { camRig } from "./lib.js";
import { setup, rig, hudRun, WIDE, NEAR, fposAt, cueKeys, ramp, win } from "./climb.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), h = hudRun(W);
  const cam = camRig([
    { t: 0, ...NEAR },
    { t: c("f13", 6) - 1.2, ...WIDE, d: 2.4 },
  ]);
  const K = [[0, 11], [c("f12"), 12], ...cueKeys(c, 13, 30).slice(1)];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.42 });
    const ff = t >= c("f13") - 0.1;
    const fp = fposAt(t, K, ff ? 0.3 : 0.5);
    r.set(t, fp, {});
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: 0, cntOp: 1, sumOp: win(t, 0, c("f13") - 0.3, 0.3), stepOp: win(t, c("f13") - 0.2, 1e9, 0.3),
      predict: { frame: 11, op: win(t, 0, c("f13") - 0.4, 0.3), answered: t >= c("f12") } });
  }
  return { W, frame };
}
