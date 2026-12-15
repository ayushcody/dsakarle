// s03 "Through the door" (frames 1-3). Frame 1: the lamp lights, the root 2 (the smallest) turns found-green.
// SIGNATURE (frame 1 -> 2): the green 2 lifts off the top of the tree and sails in a long arc across the clinic through
// the doctor's door while the camera glides after it; then the last card 7 jumps into the empty root and the array's last
// slot folds away (heap size 7 -> 6). Frame 3: 7 (i) and its two children 4 and 3 (child).
import { camRig } from "./lib.js";
import { setup, world, rig, bp, bl, fposAt, ramp, clamp, E } from "./pop.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W), h = hudRun(W);
  const fly = c("fly", 3), f2 = c("f2", 5), FD = 0.62;
  const cam = camRig([
    { t: 0, pos: bp(0, 2.6, 0.25), look: bl(0, 0.3) },
    { t: 0.1, pos: bp(0.4, 0.4), look: bl(0.5), d: Math.max(1.5, fly - 0.4) },
    { t: fly - 0.2, pos: [2.6, 3.8, 14.0], look: [3.3, 3.2, -1.0], d: f2 - fly + 0.2, e: E.inOut },
    { t: f2 + 0.1, pos: bp(), look: bl(), d: 2.4, e: E.inOut },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = ramp(t, c("lamp", 0.3), 0.5);
    set(t, { sun: 0.55, door: 0.3 + 0.7 * lamp, sign: 1 });
    let fp = fposAt(t, [[0, 0], [c("f1"), 1]], 0.5);
    if (t >= fly) fp = 1 + (t < f2 ? FD * E.inOut(clamp((t - fly) / (f2 - fly))) : FD + (1 - FD) * clamp((t - f2) / 0.9));
    if (t >= c("f3") - 0.01) fp = 2 + ramp(t, c("f3"), 0.5);
    r.set(t, fp, { flyD: FD, nameOp: 0 });
    const k = fp < 2 ? (fp >= 1 + FD ? 2 : Math.floor(fp + 0.01)) : Math.round(fp);
    const f = D.frames[k];
    h(t, f, { ruleOp: ramp(t, 0.2, 0.3), cntOp: ramp(t, 0.2, 0.4), size: fp >= 1 + FD + (1 - FD) * 0.5 ? D.frames[2].size : D.frames[1].size });
  }
  return { W, frame };
}
