// s04 "Back up a row" (frames 19-62): the predict's answer, backtrack (19): row 1's queen lifts away; row 1 tries col 3
// (20), safe (21). Then fast-forward frames 22-62, one cue per frame (0.31 s apart) with the step counter: row 2 finds
// col 1, row 3 is stuck, back up (36); row 2 and row 1 run out (41) and row 0's queen comes off (42); then col 1 for
// row 0, col 3 for row 1, col 0 for row 2, and row 3 tries col 2 (62).
import { camRig } from "./lib.js";
import { setup, world, rig, hudRun, fposAt, ramp, win } from "./qns.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0.2, 7.5, 10.0], look: [0.1, 0.1, -0.1] },
    { t: c("f22", 6) - 0.4, pos: [0, 7.6, 10.2], look: [0, 0.1, 0.7], d: 2.4 },
    { t: c("f42", 10), pos: [0.0, 7.9, 10.6], look: [0, 0.1, 0.7], d: 4 },
  ]);
  const K = [[0, 18], ...Array.from({ length: 44 }, (_, i) => [c("f" + (i + 19)), i + 19])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.38 });
    const ff = t >= c("f22") - 0.1;
    const fp = fposAt(t, K, ff ? 0.24 : 0.4);
    r.set(t, fp, { allGreen: 0 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f20") - 0.3, c("f22") - 0.3, 0.3), cntOp: 1, stepOp: win(t, c("f22") - 0.3, 1e9, 0.3),
      predict: { frame: 18, op: win(t, 0, c("f20") - 0.3, 0.3), answered: t > c("f19") } });
  }
  return { W, frame };
}
