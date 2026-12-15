// s03 "First keep" (frames 1-5): fast reads 0 at index 1 (1); 0 and 0 ring coral, the same (2); skip: the token sinks
// and fast reads 1 at index 2 (3); 1 and 0 ring coral, different (4); write: slow steps to index 1 and the 1 is copied
// there (yellow flash), the kept frame grows (5).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, ruleCard, line1, cmpHtml, F, win, tag, hud, text } from "./tp.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), cmp = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.5, 3.5, 15.2], look: [-0.5, 1.55, 0] },
    { t: 0.2, pos: [-2.0, 3.0, 11.8], look: [-2.0, 1.4, 0], d: 3.0 },
    { t: c("f5", 9) + 0.6, pos: [-1.4, 3.2, 12.6], look: [-1.4, 1.45, 0], d: 3.0 },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.8);
    r.set(t, fp);
    const k = Math.min(5, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.2, 1e9, 0.3), { ax: -50 });
    text(vars, varsCard(P, f));
    hud(vars, 1860, 150, 1, { ax: -100 });
    text(cmp, line1(P, cmpHtml(P, f), { size: 60, weight: 700, edge: f.at === "compare" ? P.coral : P.rule, bw: 3 }));
    hud(cmp, 960, 955, win(t, c("f1") - 0.1, c("f5") + 1.0, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
