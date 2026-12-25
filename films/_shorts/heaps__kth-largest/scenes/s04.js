// s04 "Push, then pop" (frames 7-14): fast-forward with the step counter: 4 in, 2 out; 5 in, 2 out; 5 in, 3 out; 6 in,
// 3 out. Each popped card flies off over the top in amber; the stream dims as it is used; the heap ends 4 5 5 6.
import { camRig } from "./lib.js";
import { setup, world, rig, hudRun, fposAt, ramp, win } from "./kl.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, bd, c } = setup(ctx);
  const set = world(W, bd), r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0.6, 3.25, 12.6], look: [0.6, 3.05, 0] },
    { t: 0.2, pos: [0.0, 3.25, 12.8], look: [0.0, 3.05, 0], d: Math.max(4, c("f14", 8)) },
  ]);
  const K = [[0, 6], ...[7, 8, 9, 10, 11, 12, 13, 14].map((k) => [c("f" + k), k, D.frames[k].at === "pop" ? 1.0 : 0.55])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const pops = [8, 10, 12, 14].map((k) => win(t, c("f" + k) + 0.25, c("f" + k) + 1.1, 0.25));
    set(t, { sun: 0.62, glow: 0.55, door: Math.max(...pops) });
    const fp = fposAt(t, K, 0.6);
    r.set(t, fp, { cast: 0, kOp: 0 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: ramp(t, 0.2, 0.3), cntOp: 1, stepOp: win(t, 0, c("left", 1e9) + 0.4, 0.3) });
  }
  return { W, frame };
}
