// s03 "One split, one merge" (frames 1-8, full pace): split 0-7 at mid 3 (a gap opens after index 3), 0-3 at 1, 0-1 at 0;
// 5 alone is sorted (base, frame 4). Merge 0-1 (frame 5): i on 5 (left, teal), j on 2 (right, indigo), k on buffer slot 0;
// the trace's predict on frame 5 (which-goes-first), held 2.5 s; the answer (frame 6): 2 flies into slot 0; 5 follows
// (drain, 7); the pair copies back up into nums (copy, 8): 2 5.
import { camRig } from "./lib.js";
import { setup, world, rig, fposAt, ramp, win } from "./mrg.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0, 5.6, 13.6], look: [0, 0.55, 1.4] },
    { t: 0.1, pos: [-0.6, 5.2, 12.8], look: [-0.6, 0.6, 1.3], d: c("f4", 6) },
    { t: c("f5", 8) - 0.4, pos: [-2.6, 4.6, 10.6], look: [-3.1, 0.7, 1.3], d: 2.4 },
    { t: c("f8", 18) - 0.2, pos: [-2.0, 4.8, 11.2], look: [-2.4, 0.7, 1.2], d: 2.0 },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.2 });
    const fp = fposAt(t, K, 0.75);
    r.set(t, fp, { cast: 0 });
    const f = D.frames[Math.round(fp)];
    const pq = win(t, c("p5") - 0.2, c("f7") - 0.3, 0.3);
    h(t, f, { ruleOp: win(t, c("f1") - 0.3, c("p5") - 0.4, 0.3) + win(t, c("f7") - 0.1, 1e9, 0.3), cntOp: ramp(t, c("f1"), 0.4),
      predict: { frame: 5, op: pq, answered: t > c("f6") } });
  }
  return { W, frame };
}
