// s04 "Fast-forward" (frames 11-31): the predict's answer, held 2.5 s: o = o, a match, so the diagonal's 1 is copied for
// free (11). Then the rest fast-forwards, one cue per frame on the spoken words, with the step counter: r meets r and s
// meets s for free, every other cell pays one, until the corner lands on 3 (31).
import { camRig } from "./lib.js";
import { setup, rig, hudRun, fposAt, cueKeys, ramp, win } from "./table.js";
import { WIDE } from "./s02.js";
import { PRED } from "./s03.js";
import { sign } from "./sign.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), h = hudRun(W), sg = sign(W);
  const cam = camRig([
    { t: 0, ...PRED },
    { t: c("f12", 6) - 1.0, ...WIDE, d: 2.4 },
  ]);
  const K = [[0, 10], [c("f11"), 11], ...cueKeys(c, 12, 31).slice(1)];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.44 });
    const ff = t >= c("f12") - 0.1;
    const fp = fposAt(t, K, ff ? 0.28 : 0.5);
    sg.set(t, { refDist: 9 });
    r.set(t, fp, { refDist: 14 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: 0, cntOp: 1, sumOp: win(t, 0, c("f12") - 0.5, 0.3), stepOp: win(t, c("f12") + 0.05, 1e9, 0.3),
      predict: { frame: 10, op: win(t, 0, c("f12") - 0.4, 0.3), answered: t >= c("f11") } });
  }
  return { W, frame };
}
