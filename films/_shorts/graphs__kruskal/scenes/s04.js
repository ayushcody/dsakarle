// s04 "A cycle?" (frames 4-15): fast-forward frames 4-12 with the step counter (1-3, 3-4, 0-2 taken, total 8).
// Frame 13: edge 0-1 (weight 4) considered; the trace's predict on frame 13 held 2.5 s, the path 0-2-1 it would close
// glowing; its answer "Skip it (cycle)": find gives root 0 for both ends (14), 0-1 red, skipped (15).
import { setup, camRig, win, dock, ruleHtml, stepHtml, predictHtml, clamp, mono, D } from "./gk.js";
import { pic, frameAt } from "./kr.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 51 });
  const X = pic(W), rule = dock(W), step = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 13);
  const K = [[0, 3], ...[4, 5, 6, 7, 8, 9, 10, 11, 12].map((f) => [c("f" + f), f]), [c("f13"), 13], [c("f14"), 14], [c("f15"), 15]];
  const cam = camRig([{ t: 0, pos: [-0.6, 11.4, 15.2], look: [-0.6, 0, 1.2] }, { t: 0.3, pos: [-1.2, 12.6, 16.4], look: [-1.2, 0, 1.0], d: Math.max(3, c("f13", 8) - 0.6) },
    { t: c("ans", 14), pos: [-1.0, 11.2, 14.8], look: [-1.0, 0, 1.2], d: 2.6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const { k } = frameAt(t, K);
    const tp = c("p13"), pk = win(t, tp - 0.3, c("ans") + 2.0, 0.3), ans = t >= c("ans") - 0.05, hold = clamp((t - tp - 0.4) / 2.4);
    const F = X.set(t, k, { chipOp: 1, cntOp: 1,
      edge: (e) => { if (ans && pk > 0.01) ["0-2", "1-2"].forEach((key) => (e[key] = { color: P.found, glow: 0.3 + 0.5 * pk })); } });
    step.set(stepHtml(P, k), 960, 120, win(t, 0.1, c("f13") - 0.1, 0.3), { ay: 0 });
    pred.set(predictHtml(P, `Edge ${mono("0-1", P.coralInk, 54)} (weight ${mono("4", P.ink, 54)}): take it, or a cycle?`, q.answer, ans, hold), 960, 120, win(t, tp - 0.3, c("f15") + 0.6, 0.3), { ay: 0 });
    rule.set(ruleHtml(P, F.at), 960, 120, Math.max(win(t, c("f13") - 0.1, tp - 0.3, 0.3), win(t, c("f15") + 0.6, 1e9, 0.3)), { ay: 0 });
  }
  return { W, frame };
}
