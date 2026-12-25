// s04 "Faster" (frames 9-36): the same moves fast-forwarded, 0.4 s a frame, with the step counter: 4 and 7 merge; 2 5 meets
// 4 7 -> 2 4 5 7; the right half splits and merges: 1 3, 2 6, then 1 2 3 6. 'merges done' climbs to 6 of 7.
import { camRig } from "./lib.js";
import { setup, world, rig, fposAt, ramp, win } from "./mrg.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [-0.4, 5.9, 14.2], look: [-0.4, 0.55, 1.4] },
    { t: 0.2, pos: [0.2, 5.8, 14.4], look: [0.2, 0.55, 1.3], d: Math.max(3, c("f36", 12) - 0.2) },
  ]);
  const K = [[0, 8], ...Array.from({ length: 28 }, (_, n) => [c("f" + (9 + n)), 9 + n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.24 });
    const fp = fposAt(t, K, 0.36);
    r.set(t, fp, { cast: 0 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: ramp(t, 0.2, 0.3), cntOp: 1, stepOp: win(t, c("faster") - 0.2, c("f36") + 0.8, 0.3) });
  }
  return { W, frame };
}
