// s03 "Fill it up" (frames 1-6, full pace): 3 in; 2 in and climbs to the root; 3; 1 climbs all the way up; 2 makes five
// (counter red 5 / 4); the trace's predict on frame 5 (push-then-pop), held 2.5 s; the answer, frame 6: the root 1 is
// lifted out over the top and flies off to the doctor's door, the last card takes the root; 4 / 4.
import { camRig } from "./lib.js";
import { setup, world, rig, hudRun, fposAt, ramp, win } from "./kl.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, bd, c } = setup(ctx);
  const set = world(W, bd), r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [1.6, 3.25, 12.6], look: [1.6, 3.05, 0] },
    { t: 0.2, pos: [-0.3, 3.25, 12.3], look: [-0.3, 3.05, 0], d: Math.max(4, c("f5", 10) - 0.4) },
    { t: c("f6", 20) + 0.2, pos: [0.6, 3.25, 12.6], look: [0.6, 3.05, 0], d: 3.0 },
  ]);
  const K = [[0, 0], [c("f1"), 1], [c("f2"), 2, 1.2], [c("f3"), 3], [c("f4"), 4, 1.6], [c("f5"), 5], [c("f6"), 6, 2.0]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.6, glow: 0.5, door: win(t, c("f6") + 0.6, c("f6") + 3.2, 0.4) });
    const fp = fposAt(t, K, 0.8);
    r.set(t, fp, { cast: 0 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0.2, c("p5") - 0.4, 0.3), cntOp: 1,
      predict: { frame: 5, op: win(t, c("p5") - 0.2, 1e9, 0.3), answered: t > c("f6") } });
  }
  return { W, frame };
}
