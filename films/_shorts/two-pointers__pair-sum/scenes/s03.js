// s03 "First looks" (frames 1-6): 1 + 15 = 16 rings coral (1), too small: the 1 sinks and left steps onto 2 (2);
// 2 + 15 = 17 (3), left steps onto 4 (4); 4 + 15 = 19 (5): the trace's predict (which-pointer-moves) replaces the rule
// card, held 2.5 s, then its answer (frame 6): the 15 sinks and right steps back onto 10.
import { camRig } from "./lib.js";
import { ramp } from "./lib.js";
import { setup, rig, fposAt, varsCard, counterRows, ruleCard, predictCard, line1, sumHtml, F, win, tag, hud, text } from "./tp.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), sum = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 5);
  const cam = camRig([
    { t: 0, pos: [0, 3.3, 13.6], look: [0, 1.45, 0] },
    { t: 0.2, pos: [-0.1, 3.1, 13.2], look: [-0.1, 1.4, 0], d: c("f4", 8) },
    { t: c("p5", 10) - 0.4, pos: [0.2, 3.2, 13.0], look: [0.2, 1.4, 0], d: 3.0 },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5, 6].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.8);
    r.set(t, fp, { rowName: 1 - ramp(t, c("f5"), 0.5) });
    const k = Math.min(6, Math.round(fp)), f = F[k];
    const inPred = win(t, c("p5") - 0.2, c("f6") + 2.0, 0.35);
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.2, c("p5") - 0.3, 0.3) + win(t, c("f6") + 2.0, 1e9, 0.3), { ax: -50 });
    text(pred, predictCard(P, q, t >= c("f6")));
    hud(pred, 820, 110, inPred, { ax: -50 });
    text(vars, varsCard(P, counterRows(P, f)));
    hud(vars, 1860, 150, 1, { ax: -100 });
    text(sum, line1(P, sumHtml(P, k), { size: 72, weight: 700, edge: f.at === "compare" ? P.coral : P.rule, bw: 3 }));
    hud(sum, 960, 950, win(t, c("f1") - 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
