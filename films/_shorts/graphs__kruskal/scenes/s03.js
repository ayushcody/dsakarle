// s03 "One-two" (frames 0-3), full pace: the sorted chips (0); edge 1-2 (weight 1) considered, ends compared (1);
// find: roots 1 and 2, different (2); take it: 1-2 green, total 1 (3). Rule card per step.
import { setup, camRig, win, dock, ruleHtml } from "./gk.js";
import { pic, frameAt, CAMS } from "./kr.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 51 });
  const X = pic(W), rule = dock(W);
  const K = [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3]];
  const cam = camRig([{ t: 0, pos: [0.8, 16.6, 17.8], look: [0.8, 0, -1.3] }, { t: 0.3, ...CAMS, d: 3.2 }, { t: 3.6, pos: [-0.6, 11.4, 15.2], look: [-0.6, 0, 1.2], d: Math.max(3, DUR - 4) }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const { k } = frameAt(t, K);
    const F = X.set(t, k, { chipOp: 1, cntOp: 1 });
    rule.set(ruleHtml(P, F.at), 960, 120, win(t, 0.2, 1e9, 0.3), { ay: 0 });
  }
  return { W, frame };
}
