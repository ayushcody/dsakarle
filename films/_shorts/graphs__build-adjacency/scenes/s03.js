// s03 "Edge zero to one" (frames 0-3), full pace: five empty rows (0); edge 0-1 glows coral, both ends coral (1);
// 1 drops into row 0, amber (2); 0 drops into row 1, amber (3). The rule card shows each step's anchor.
import { setup, camRig, fposAt, win, dock, ruleHtml, D } from "./gk.js";
import { pic, MID } from "./adj.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 12 });
  const X = pic(W), rule = dock(W);
  const C0 = { pos: [MID[0] + 2.4, 12.2, 12.0], look: [MID[0] + 2.4, 0, -1.5] };
  const cam = camRig([
    { t: 0, ...C0 },
    { t: 0.3, pos: [MID[0] + 2.2, 11.8, 11.6], look: [MID[0] + 2.2, 0, -1.4], d: Math.max(3, c("f2", 8)) },
    { t: c("f3", 10), pos: [MID[0] + 2.4, 12.0, 11.8], look: [MID[0] + 2.4, 0, -1.4], d: 3 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const F = X.set(t, fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3]], 0.5));
    rule.set(ruleHtml(P, F.at), 900, 130, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    void D;
  }
  return { W, frame };
}
