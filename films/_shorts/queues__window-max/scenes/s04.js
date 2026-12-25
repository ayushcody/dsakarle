// s04 "Five arrives" (frames 6-12): frames 6-8 fast-forwarded with the step counter (-3 waits, max 3 again); index 1 slides
// out of the deque's front (frame 9); the trace's predict on frame 9 (pop-back-or-keep: 5 arrives, the back holds -3),
// held 2.5 s; the answer: -3 (frame 10) and -1 (frame 11) lift off, 5 alone at the front (frame 12).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, F } from "./wm.js";
import { hudRun } from "./run.js";
import { predictCard, fposAt, win, ramp } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd, fr, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const pred = tag(W, "", { size: 40 });
  const Q = D.predicts.find((p) => p.frame === 9);
  const cam = camRig([
    { t: 0, pos: [-0.8, 7.4, 13.2], look: [-0.7, 1.0, 1.6] },
    { t: 0.3, pos: [0.2, 7.2, 13.0], look: [0.0, 1.0, 1.6], d: Math.max(3, c("f9", 6) - 0.4) },
    { t: c("p9", 9) - 0.2, pos: [0.4, 6.6, 12.0], look: [0.2, 1.0, 1.8], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0006, bloom: 0.48 }); bd.set(t, { glow: 0.15 }); fr.set(t, { glow: 0.25 });
    const fp = fposAt(t, [[0, 5], [c("f6"), 6], [c("f7"), 7], [c("f8"), 8], [c("f9"), 9], [c("f10"), 10], [c("f11"), 11], [c("f12"), 12]], 0.7);
    r.set(t, fp);
    const pz = c("p9");
    h(t, F[Math.round(fp)], { ruleOp: win(t, 0.2, pz - 0.3, 0.3), outOp: 1, stepOp: win(t, c("f6") - 0.2, c("f8") + 1.0, 0.3) });
    const ans = t >= c("f10") - 0.1;
    text(pred, predictCard(P, Q.prompt, `${Q.answer}`, ans));
    hud(pred, 960, 110, win(t, pz - 0.2, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, pz - 0.2, 0.4) });
  }
  return { W, frame };
}
