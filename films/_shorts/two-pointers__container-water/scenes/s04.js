// s04 "Which wall moves?" (frames 5-12): 49 recorded as most water (5) and the trace's predict on that frame
// (which-pointer-moves), held 2.5 s; answer (frame 6): the 7 drops and right steps back. Then fast-forward with a step
// counter: area 18 (7), no new best (8), right back (9); area 40 (10), no (11), right back (12).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, ruleCard, predictCard, line1, mono, F, LAST, WZ, win, tag, hud, text } from "./tp.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 5);
  const cam = camRig([
    { t: 0, pos: [0.1, 3.1, 17.0], look: [0.1, 1.3, WZ - 0.4] },
    { t: 0.2, pos: [0.3, 3.2, 17.2], look: [0.3, 1.3, WZ - 0.4], d: c("f12", 12) },
  ]);
  const K = [[0, 4], ...[5, 6, 7, 8, 9, 10, 11, 12].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.5);
    r.set(t, fp);
    const k = Math.min(12, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 840, 120, win(t, 0.1, c("p5") - 0.3, 0.3) + win(t, c("f6") + 2.0, 1e9, 0.3), { ax: -50 });
    text(pred, predictCard(P, q, t >= c("f6")));
    hud(pred, 820, 110, win(t, c("p5") - 0.2, c("f6") + 2.0, 0.35), { ax: -50 });
    text(vars, varsCard(P, f));
    hud(vars, 1860, 150, 1, { ax: -100 });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(LAST))}`, { size: 52 }));
    hud(step, 960, 955, win(t, c("f7") - 0.4, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
