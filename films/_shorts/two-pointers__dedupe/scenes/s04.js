// s04 "Write or skip?" (frames 6-12): fast-forward with a step counter: fast reads 1 (6), same (7), reads 1 again (8),
// same (9), reads 2 with slow on 1 (10): the trace's predict (write-or-skip), held 2.5 s; answer (frames 11-12):
// different, so slow steps to index 2 and 2 is copied there.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, ruleCard, predictCard, line1, mono, F, LAST, win, tag, hud, text } from "./tp.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 10);
  const cam = camRig([
    { t: 0, pos: [-1.4, 3.2, 12.6], look: [-1.4, 1.45, 0] },
    { t: 0.2, pos: [-0.6, 3.2, 13.8], look: [-0.6, 1.6, 0], d: c("p10", 7) },
  ]);
  const K = [[0, 5], ...[6, 7, 8, 9, 10, 11, 12].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.55);
    r.set(t, fp);
    const k = Math.min(12, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.1, c("p10") - 0.3, 0.3) + win(t, c("f11") + 2.0, 1e9, 0.3), { ax: -50 });
    text(pred, predictCard(P, q, t >= c("f11")));
    hud(pred, 820, 110, win(t, c("p10") - 0.2, c("f11") + 2.0, 0.35), { ax: -50 });
    text(vars, varsCard(P, f));
    hud(vars, 1860, 150, 1, { ax: -100 });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(LAST))}`, { size: 52 }));
    hud(step, 960, 955, win(t, 0.2, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
