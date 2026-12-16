// s03 "Zero and one" (frames 0-3), full pace: six groups (0); find(0): 0 is its own root, green (1); find(1): a root
// too (2); different roots: 1 glides in under 0, the amber arrow 1 -> 0 appears, parent[1] = 0, groups 5 (3).
import { setup, camRig, win, dock, ruleHtml, D } from "./gk.js";
import { pic, fpAt, CAM_RULES } from "./uf.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 41 });
  const X = pic(W), rule = dock(W);
  const K = [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3]];
  const cam = camRig([{ t: 0, ...CAM_RULES }, { t: 0.3, pos: [-1.2, 10.4, 12.8], look: [-1.4, 0, 0.4], d: Math.max(3, DUR - 2) }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const fp = fpAt(t, K), F = X.set(t, fp, { rowOp: 1, cntOp: 1 });
    rule.set(ruleHtml(P, F.at), 960, 120, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    void D;
  }
  return { W, frame };
}
