// s04 "Already friends?" (frames 4-16): pairs 2-3 and 0-2 at fast-forward pace (step counter); pair 3-4: the walk
// 3 -> 2 -> 0 glows coral (10), path compression swings 3's arrow straight to 0, amber (11), 4 hangs under 0 (12-13).
// Pair 1-4: find(1) = 0 (14), the trace's predict on frame 14 held 2.5 s; its answer "Yes, same group": find(4) = 0
// (15), same root, skip (16).
import { setup, camRig, win, dock, ruleHtml, stepHtml, predictHtml, clamp, mono, D } from "./gk.js";
import { pic, fpAt, CAM } from "./uf.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 41 });
  const X = pic(W), rule = dock(W), step = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 14);
  const K = [[0, 3], ...[4, 5, 6, 7, 8, 9].map((f) => [c("f" + f), f]), [c("f10"), 10], [c("f11"), 11], [c("f12"), 12], [c("f13"), 13], [c("f14"), 14], [c("f15"), 15], [c("f16"), 16]];
  const cam = camRig([{ t: 0, pos: [-1.2, 10.4, 12.8], look: [-1.4, 0, 0.4] }, { t: 0.3, pos: [0, 11.8, 13.6], look: [0, 0, 1.2], d: 3.2 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const fp = fpAt(t, K), tp = c("p14"), ans = t >= c("ans") - 0.05, hold = clamp((t - tp - 0.4) / 2.4);
    const F = X.set(t, fp, { rowOp: 1, cntOp: 1 });
    const ff = t < c("f10") - 0.1, k = Math.round(fp);
    step.set(stepHtml(P, k), 960, 120, win(t, 0.1, c("f10") - 0.1, 0.3), { ay: 0 });
    rule.set(ruleHtml(P, F.at), 960, 120, win(t, c("f10") - 0.1, tp - 0.3, 0.3), { ay: 0 });
    pred.set(predictHtml(P, q.prompt.replace(/(\d)/g, (d) => mono(d, P.coralInk, 54)), q.answer, ans, hold), 960, 120, win(t, tp - 0.3, 1e9, 0.3), { ay: 0 });
    void ff;
  }
  return { W, frame };
}
