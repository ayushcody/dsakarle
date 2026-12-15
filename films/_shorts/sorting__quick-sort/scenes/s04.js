// s04 "Final place" (frames 6-9), the SIGNATURE: the predict's answer (frame 6: 2 swaps left), 8 waits (7), 3 swaps in
// (8). Frame 9 ('place'): the camera glides down to a low angle on slot 4 while the coral pivot 5 lifts high off
// index 7 and arcs over the big side into slot 4 (7 slides out underneath); it lands found-green (the trace's 'found'
// mark) and a green frame snaps down round it. Arjun's line over smaller-left, bigger-right.
import { camRig } from "./lib.js";
import { setup, world, rig, fposAt, ramp, win, E } from "./qck.js";
import { hudRun } from "./run.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0.2, 4.2, 11.4], look: [0.2, 0.95, 0.6] },
    { t: c("f9", 9) - 0.5, pos: [3.6, 2.1, 8.0], look: [0.3, 1.25, 0], d: 3.2, e: E.inOut },
    { t: c("final", 13) + 0.6, pos: [2.0, 3.4, 12.6], look: [1.2, 1.1, 0], d: 2.6 },
  ]);
  const K = [[0, 5], ...[6, 7, 8, 9].map((k) => [c("f" + k), k])];
  const placed = D.frames[9].found[0];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.22 });
    const fp = fposAt(t, K, 0.75);
    const fp9 = t >= c("f9") ? 8 + ramp(t, c("f9"), 1.5, (x) => x) : fp; // the landing gets 1.5 s
    r.set(t, fp9, { cast: ramp(t, c("arjun") - 0.8, 0.5), arjunHop: speakHop(t, c("arjun", 1e9)),
      lock: { i: placed, k: ramp(t, c("f9") + 1.4, 0.45, E.out) } });
    const f = D.frames[Math.round(fp9)];
    h(t, f, { ruleOp: win(t, c("f7") - 0.3, 1e9, 0.3), cntOp: 1,
      predict: { frame: 5, op: win(t, 0, c("f7") - 0.3, 0.3), answered: t > c("f6") } });
  }
  return { W, frame };
}
