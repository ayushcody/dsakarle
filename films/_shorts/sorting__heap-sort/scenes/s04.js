// s04 "Biggest off the top" (frames 6-12). 4 at the root sinks below 10 (6-8), then below 5 (9-10): the heap is built,
// 10 on top. The SIGNATURE (11-12): the coral root 10 lifts off the top in a high arc and trades places with the last
// heap cell (3 climbs to the root); then it drops out of the tree onto slot 5 at the back of the desk row, which turns
// found-green, and the heap bracket shrinks by one; the camera glides round to follow it down; the counter pulses 1 / 6.
import { camRig } from "./lib.js";
import { setup, world, rig, fposAt, ramp, win, clamp, E } from "./hp.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [-0.8, 3.4, 12.2], look: [-0.8, 3.25, 0] },
    { t: 0.2, pos: [0, 3.5, 13.0], look: [0, 2.95, 0], d: 3.0 },
    { t: c("f11", 7) - 0.6, pos: [-1.0, 3.6, 11.8], look: [0.5, 3.2, -0.4], d: 2.0, e: E.inOut },
    { t: c("f11", 7) + 1.4, pos: [3.4, 3.0, 10.6], look: [1.3, 2.1, -0.2], d: 3.0, e: E.inOut },
  ]);
  const K = [[0, 5], ...[6, 7, 8, 9, 10].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.22 });
    let fp = fposAt(t, K, 0.6);
    if (t >= c("f11")) fp = 10 + ramp(t, c("f11"), 1.6, (x) => x) + ramp(t, c("f11") + 1.7, 1.5, (x) => x);
    if (t >= c("f12") && fp < 12) fp = 12;
    r.set(t, fp, { cast: 0 });
    const f = D.frames[Math.round(Math.min(fp, 12))];
    h(t, f, { ruleOp: ramp(t, 0.2, 0.3), cntOp: 1, cntScale: 1 + 0.1 * Math.sin(Math.PI * clamp((fp - 11.85) / 0.3)) * (fp > 11.85 ? 1 : 0) });
    void win;
  }
  return { W, frame };
}
