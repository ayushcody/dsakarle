// s04 "One step back" (frames 8-12): the predict's answer (frame 8: unchoose removes only 3, the string winds back one
// fork), skip 3 (9), save [1,2] (10), unchoose 2 (11), skip it (12). Arjun at the gate names it: backtracking.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, ramp, win } from "./sub.js";
import { hudRun } from "./run.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, back, mood, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [-2.0, 13.6, 10.6], look: [-2.0, 0, -2.2] },
    { t: 0.1, pos: [-1.2, 14.0, 11.2], look: [-1.2, 0, -1.9], d: Math.max(3, c("f10", 5)) },
    { t: c("arjun", 10) - 1.0, pos: [-0.4, 14.4, 11.8], look: [-0.4, 0, -1.7], d: 2.4 },
  ]);
  const K = [[0, 7], ...[8, 9, 10, 11, 12].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.3, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: 0 });
    const fp = fposAt(t, K, 0.8);
    r.set(t, fp, { rows: 1, arjunOp: ramp(t, c("f11") - 0.3, 0.5), arjunHop: speakHop(t, c("arjun", 1e9)) });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f9") - 0.3, 1e9, 0.3), cntOp: 1,
      predict: { frame: 7, op: win(t, 0, c("f9") - 0.3, 0.3), answered: t > c("f8") } });
  }
  return { W, frame };
}
