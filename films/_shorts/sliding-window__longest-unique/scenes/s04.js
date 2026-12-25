// s04 "A repeat" (frames 10-14): Arjun reaches the second 'a' (frame 10, coral, the check); the trace's predict on frame 10
// (expand-or-shrink), held 2.5 s; the answer: Tara drops the old 'a' (frame 11), the check again (12), the new 'a' comes in
// (13), length 3 only ties the best (14).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, valley, rig, hudRun, F } from "./sw.js";
import { predictCard, fposAt, win, ramp } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const v = valley(W), r = rig(W), h = hudRun(W);
  const pred = tag(W, "", { size: 40 });
  const Q = D.predicts.find((p) => p.frame === 10);
  const pz = c("p10", 2);
  const cam = camRig([
    { t: 0, pos: [-0.6, 5.6, 13.4], look: [-0.5, 0.9, 0.2] },
    { t: 0.2, pos: [-0.8, 5.2, 12.6], look: [-0.8, 0.9, 0.2], d: Math.max(3, c("ans", 6) - 0.4) },
    { t: c("ans", 6) - 0.2, pos: [-0.2, 5.6, 13.4], look: [-0.1, 0.9, 0.2], d: 3.0 },
  ]);
  const keys = [[0, 9], ...[10, 11, 12, 13, 14].map((f) => [c("f" + f), f])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.2, aperture: 0.0005, bloom: 0.42 }); v.set(t);
    const fp = fposAt(t, keys, 0.55);
    r.set(t, fp);
    h(t, F[Math.round(fp)], { ruleOp: 1 - win(t, pz - 0.2, 1e9, 0.3) });
    text(pred, predictCard(P, Q.prompt, Q.answer, t >= c("ans") - 0.1));
    hud(pred, 830, 110, win(t, pz - 0.2, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, pz - 0.2, 0.4) });
  }
  return { W, frame };
}
