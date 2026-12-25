// s04 "What else?" (frames 4-6): edge 0-2 glows (4); 2 joins row 0 (5); the trace's predict on frame 5 (tag both-ways),
// held 2.5 s: "Edge 0-2 is undirected. What else?"; the answer, the trace's own "Also add it to the other list", and
// 0 drops into row 2 (6).
import { setup, camRig, fposAt, win, dock, ruleHtml, predictHtml, clamp, mono, D } from "./gk.js";
import { pic, MID } from "./adj.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 12 });
  const X = pic(W), rule = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 5), e = D.frames[5].vars.edge;
  const cam = camRig([
    { t: 0, pos: [MID[0] + 2.4, 12.0, 11.8], look: [MID[0] + 2.4, 0, -1.4] },
    { t: 0.3, pos: [MID[0] + 2.2, 11.6, 11.4], look: [MID[0] + 2.2, 0, -1.3], d: Math.max(3, c("p5", 4)) },
    { t: c("f6", 9), pos: [MID[0] + 2.4, 12.0, 11.8], look: [MID[0] + 2.4, 0, -1.4], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const F = X.set(t, fposAt(t, [[0, 3], [c("f4"), 4], [c("f5"), 5], [c("f6"), 6]], 0.5));
    const tp = c("p5"), ans = t >= c("ans") - 0.05, hold = clamp((t - tp - 0.4) / 2.4);
    rule.set(ruleHtml(P, F.at), 900, 130, win(t, 0.2, tp - 0.2, 0.3), { ay: 0 });
    pred.set(predictHtml(P, `Edge ${mono(e, P.coralInk, 54)} is undirected. What else?`, q.answer, ans, hold), 900, 130, win(t, tp - 0.2, 1e9, 0.3), { ay: 0 });
  }
  return { W, frame };
}
