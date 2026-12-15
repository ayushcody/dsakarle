// s04 "Big enough" (frames 7-10): Arjun adds 2 and the sum is 8 (frame 7); the trace's predict on frame 7
// (expand-or-shrink: sum 8, target 7), held 2.5 s; the answer: the check (frame 8), record length 4 (frame 9),
// Tara drops 2 and the sum falls to 6 (frame 10).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, valley, rig, hudRun, F } from "./sw.js";
import { predictCard, fposAt, win, ramp } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const v = valley(W), r = rig(W), h = hudRun(W);
  const pred = tag(W, "", { size: 40 });
  const Q = D.predicts.find((p) => p.frame === 7);
  const pz = c("p7", 2);
  const cam = camRig([
    { t: 0, pos: [-0.4, 5.0, 11.6], look: [-0.3, 0.9, 0.2] },
    { t: 0.2, pos: [-0.6, 4.6, 10.6], look: [-0.6, 0.9, 0.2], d: Math.max(3, c("ans", 6) - 0.4) },
    { t: c("ans", 6) - 0.2, pos: [0, 4.9, 11.4], look: [0, 0.9, 0.2], d: 3.0 },
  ]);
  const keys = [[0, 6], ...[7, 8, 9, 10].map((f) => [c("f" + f), f])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.25, aperture: 0.0005, bloom: 0.42 }); v.set(t);
    const fp = fposAt(t, keys, 0.6);
    r.set(t, fp);
    h(t, F[Math.round(fp)], { ruleOp: 1 - win(t, pz - 0.2, 1e9, 0.3) });
    text(pred, predictCard(P, Q.prompt, Q.answer, t >= c("ans") - 0.1));
    hud(pred, 830, 110, win(t, pz - 0.2, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, pz - 0.2, 0.4) });
  }
  return { W, frame };
}
