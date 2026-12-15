// s03 "Zero goes first" (frames 0-6), full pace: node 4 ringed, two locks (0); 0 has no locks and joins the queue (1);
// take 0 into the order (2); road 0 -> 1 glows amber and its lock falls (3); 1 joins the queue (4); road 0 -> 2 (5);
// 2 joins (6). The rule card shows each step's anchor.
import { setup, camRig, win, dock, ruleHtml } from "./gk.js";
import { pic, frameAt } from "./tp.js";

export const CAM0 = { pos: [0.6, 12.4, 14.6], look: [0.6, 0, -2.4] };
export const CAMR = { pos: [0, 11.6, 15.8], look: [0, 0, -0.5] };
export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 21 });
  const X = pic(W), rule = dock(W);
  const K = [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3], [c("f4"), 4], [c("f5"), 5], [c("f6"), 6]];
  const cam = camRig([{ t: 0, ...CAM0 }, { t: 0.3, ...CAMR, d: 3.2 }, { t: 3.6, pos: [0.2, 11.2, 15.4], look: [0.2, 0, -0.5], d: Math.max(3, DUR - 4) }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const { k, since } = frameAt(t, K);
    const F = X.set(t, k, since, { rowsOp: win(t, 0.3, 1e9, 0.4) });
    rule.set(ruleHtml(P, F.at), 960, 120, win(t, 0.2, 1e9, 0.3), { ay: 0 });
  }
  return { W, frame };
}
