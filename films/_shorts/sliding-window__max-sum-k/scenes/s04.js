// s04 "One too many" (frames 4-7): the trace's predict on frame 4 (expand-or-shrink: the window holds 3 of 3), held 2.5 s;
// the answer: Arjun adds 1 (frame 5, four numbers), Tara drops 2 (frame 6), the sum 7 doesn't beat 8 (frame 7).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, valley, rig, hudRun, F } from "./sw.js";
import { predictCard, fposAt, win, ramp } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const v = valley(W), r = rig(W), h = hudRun(W);
  const pred = tag(W, "", { size: 40 });
  const Q = D.predicts.find((p) => p.frame === 4);
  const pz = c("p4", 1);
  const cam = camRig([
    { t: 0, pos: [-0.4, 5.0, 11.6], look: [-0.3, 0.9, 0.2] },
    { t: 0.2, pos: [-0.2, 4.6, 10.6], look: [-0.3, 0.9, 0.2], d: Math.max(3, c("ans", 6) - 0.4) },
    { t: c("ans", 6) - 0.2, pos: [0.2, 4.9, 11.4], look: [0, 0.9, 0.2], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.25, aperture: 0.0005, bloom: 0.42 }); v.set(t);
    const fp = fposAt(t, [[0, 4], [c("f5"), 5], [c("f6"), 6], [c("f7"), 7]], 0.7);
    r.set(t, fp);
    h(t, F[Math.round(fp)], { ruleOp: 1 - win(t, pz - 0.2, 1e9, 0.3) });
    text(pred, predictCard(P, Q.prompt, Q.answer, t >= c("ans") - 0.1));
    hud(pred, 830, 110, win(t, pz - 0.2, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, pz - 0.2, 0.4) });
  }
  return { W, frame };
}
