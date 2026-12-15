// s04 "Faster" (frames 4-8): fast-forward with a step counter: compare A-A (4), match (5: a second thread), compare C-C
// (6), match (7: a third thread; left on e, right on the space). The trace's predict on frame 7 (skip-or-compare):
// "Pause. What happens next?", held, then the answer (frame 8): skip, the space fades to a ghost, right moves onto e.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, ruleCard, predictCard, line1, mono, F, win, tag, hud, text } from "./str.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 7);
  const cam = camRig([
    { t: 0, pos: [0, 4.4, 16.8], look: [0, 2.4, 0] },
    { t: 0.2, pos: [0, 4.6, 17.6], look: [0, 2.4, 0], d: c("f7", 5) },
    { t: c("p7", 6) - 0.3, pos: [0.2, 4.4, 16.8], look: [0.2, 2.2, 0], d: 2.4 },
  ]);
  const K = [[0, 3], ...[4, 5, 6, 7, 8].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.55);
    r.set(t, fp);
    const f = F[Math.min(8, Math.round(fp))];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.1, c("p7") - 0.3, 0.3) + win(t, c("f8") + 2.0, 1e9, 0.3), { ax: -50 });
    text(pred, predictCard(P, q, t >= c("f8")));
    hud(pred, 860, 110, win(t, c("p7") - 0.2, c("f8") + 2.0, 0.35), { ax: -50 });
    text(vars, varsCard(P, f));
    hud(vars, 1860, 150, 1, { ax: -100 });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(F.length - 1))}`, { size: 48 }));
    hud(step, 960, 930, win(t, 0.2, c("p7") - 0.3, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
