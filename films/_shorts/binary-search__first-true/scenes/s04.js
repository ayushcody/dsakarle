// s04 "Could it be mid?" (frames 4-6): mid lands on index 2 (4); 5 ≥ 5 rings coral (5). The trace's predict on frame 5
// (boundary) replaces the rule card with its own question and options, held through the 2.5 s gap; then the answer
// turns green and hi slides to 2 (6), cells left 4 -> 2.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, F, ruleCard, counter, codeLine, predictCard, win, ramp, clamp, tag, hud, text } from "./bs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W, { arjunDx: 2.8 });
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 5);
  const K = [[0, 3], [c("f4"), 4], [c("f5"), 5], [c("f6"), 6]];
  const ans = c("ans");
  const cam = camRig([
    { t: 0, pos: [-0.8, 6.0, 16.0], look: [-0.8, 0.3, 2.6] },
    { t: 0.2, pos: [-1.2, 5.4, 14.8], look: [-1.2, 0.4, 2.6], d: c("p5", 4) + 0.6 },
    { t: ans - 0.2, pos: [-0.8, 6.0, 16.0], look: [-0.8, 0.3, 2.6], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, 0.42, { top: `FIRST ≥ ${D.target}`, big: "" });
    const fp = fposAt(t, K, 0.7);
    r.set(t, fp, { nameOp: 0 });
    const k = Math.min(6, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 110, win(t, 0, c("p5") - 0.3, 0.3) + win(t, ans + 2.0, 1e9, 0.3), { ax: -50 });
    text(pred, predictCard(P, q, t >= ans));
    hud(pred, 960, 100, win(t, c("p5") - 0.2, ans + 2.0, 0.35), { ax: -50 });
    text(cnt, counter(P, [["target", String(D.target), P.coralInk], [D.gaugeLabel.toLowerCase(), String(f.gauge)]]));
    hud(cnt, 1860, 150, 1 - win(t, c("p5") - 0.2, ans + 2.0, 0.3), { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - c("f6") - 0.3) / 0.4)) });
    text(code, codeLine(P, f));
    hud(code, 960, 950, 1, { ax: -50, ay: -50 });
  }
  return { W, frame };
}
