// s03 "From zero" (frames 0-6), full pace: dist 0 ∞ ∞ ∞ ∞ ∞ (0); pick 0 (1); settle it (2); road 0-1 tried, 0 + 4 = 4
// beats ∞ (3); 1 lowered to 4, amber (4); road 0-2 (5); 2 lowered to 1 (6). Rule card per step; the sum under it.
import { setup, camRig, win, dock, ruleHtml, D } from "./gk.js";
import { pic, frameAt, CAMS } from "./dj.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 31 });
  const X = pic(W), rule = dock(W);
  const K = [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3], [c("f4"), 4], [c("f5"), 5], [c("f6"), 6]];
  const cam = camRig([{ t: 0, pos: [0.6, 12.6, 14.2], look: [0.6, 0, -2.4] }, { t: 0.3, ...CAMS, d: 3.2 }, { t: 3.6, pos: [-0.6, 11.2, 15.2], look: [-0.6, 0, -0.5], d: Math.max(3, DUR - 4) }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const { k } = frameAt(t, K);
    const F = X.set(t, k, { rowOp: 1 });
    rule.set(ruleHtml(P, F.at), 960, 120, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    void D;
  }
  return { W, frame };
}
