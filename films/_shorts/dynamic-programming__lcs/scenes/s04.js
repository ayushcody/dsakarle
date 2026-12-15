// s04 "Fast-forward" (frames 17-33): the predict's answer, held 2.5 s: B = B, a match, so the arrow comes from the
// diagonal and 1 + 1 = 2 is written (17). Then the rest fast-forwards, one cue per frame on the spoken words, with the
// step counter, until the corner lands on 3 (33).
import { camRig } from "./lib.js";
import { setup, rig, hudRun, fposAt, cueKeys, ramp, win } from "./table.js";
import { WIDE } from "./s02.js";
import { PRED } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), h = hudRun(W);
  const cam = camRig([
    { t: 0, ...PRED },
    { t: c("f18", 6) - 1.0, ...WIDE, d: 2.4 },
  ]);
  const K = [[0, 16], [c("f17"), 17], ...cueKeys(c, 18, 33).slice(1)];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.44 });
    const ff = t >= c("f18") - 0.1;
    const fp = fposAt(t, K, ff ? 0.28 : 0.5);
    r.set(t, fp, { refDist: 14 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: 0, cntOp: 1, sumOp: win(t, 0, c("f18") - 0.3, 0.3), stepOp: win(t, c("f18") - 0.2, 1e9, 0.3),
      predict: { frame: 16, op: win(t, 0, c("f18") - 0.4, 0.3), answered: t >= c("f17") } });
  }
  return { W, frame };
}
