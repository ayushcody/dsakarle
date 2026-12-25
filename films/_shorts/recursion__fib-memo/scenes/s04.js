// s04 "The memo hit" (frames 16-18), the SIGNATURE: the predict (frame 16) is held 2.5 s, then frame 17, the hit:
// fib(2) is found in slot 2 and lights found-green. The camera eases in low on it while, in error red, the calls plain
// recursion would have made under it (data.js ghosts: fib(1), fib(0); the trace's 'would make 2 more calls') grow down
// as ghosts, then fold up into the box and down into memo slot 2, which pulses green. Frame 18: fib(4) = 3 into slot 4.
import { camRig } from "./lib.js";
import { setup } from "./fair.js";
import { rig, CAM_RUN, TZ, NX, NY, SX, E, ramp, win, clamp, lerp } from "./memo.js";
import { hudRun } from "./run.js";
import { fposAt, speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const hitId = D.frames[17].calls.at(-1).id, hj = D.pos[hitId], slot = D.frames[17].calls.at(-1).label.match(/\d+/)[0] * 1;
  const T = { f17: c("f17", 4), g: c("saved", 6), f18: c("f18", 8), arjun: c("arjun", 10) };
  const cam = camRig([
    { t: 0, pos: [-0.4, 3.2, 14.6], look: [-0.4, 2.75, TZ] },
    { t: T.f17 + 0.6, pos: [-0.2, 2.9, 13.7], look: [-0.2, 2.6, TZ], d: Math.max(1.5, T.g - 1.2 - T.f17 - 0.6) },
    { t: T.g - 1.0, pos: [0.7, 2.35, 10.6], look: [-0.1, 1.8, TZ], d: 2.4 },
    { t: Math.max(T.f18 + 0.3, T.g + 2.4), pos: CAM_RUN.pos, look: CAM_RUN.look, d: 2.8 },
  ]);
  const K = [[0, 16], [T.f17, 17], [T.f18, 18]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.32, aperture: 0.0008, bloom: 0.42 });
    back.set(t, { glow: 0 });
    const fp = fposAt(t, K, 0.6);
    const grow = ramp(t, T.g - 0.3, 1.1, (x) => x), fold = ramp(t, T.g + 1.0, 0.9);
    const pulse = Math.sin(Math.PI * clamp((t - T.g - 1.6) / 1.4));
    r.set(t, fp, { ghost: { id: hitId, grow, fold }, pulse: { slot, k: Math.max(0, pulse) },
      arjunHop: speakHop(t, T.arjun),
      saved: { html: `${D.saved[17]} calls saved`, at: [NX(hj) + 2.35, NY(hj) - 0.72, TZ + 0.3], op: win(t, T.g + 0.2, T.f18 + 1.5, 0.3) } });
    h(t, r.frame(fp), { ruleOp: win(t, T.f17 + 1.3, T.g - 0.9, 0.3) + win(t, Math.max(T.f18, T.g + 2.4) + 1.0, 1e9, 0.3), cntOp: 1,
      predict: { frame: 16, op: win(t, 0, T.f17 + 1.0, 0.3), answered: t > T.f17 } });
  }
  return { W, frame };
}
