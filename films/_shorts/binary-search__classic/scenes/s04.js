// s04 "Too big" (frames 5-6): 38 rings coral, 38 > 23 (5). The trace's predict on frame 5 (which-half) replaces the
// rule card with its own question and options, held through the 2.5 s gap; then the answer turns green and the right
// half sinks: hi = mid - 1 = 5 (6), candidates 4 -> 1.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, F, ruleCard, counter, codeLine, predictCard, win, ramp, clamp, tag, hud, text } from "./bs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 5);
  const K = [[0, 4], [c("f5"), 5], [c("f6"), 6]];
  const ans = c("ans");
  const cam = camRig([
    { t: 0, pos: [1.4, 5.6, 14.6], look: [1.2, 0.3, 2.6] },
    { t: 0.2, pos: [1.9, 5.0, 13.2], look: [1.6, 0.4, 2.6], d: c("p5", 3) + 0.8 },
    { t: ans - 0.2, pos: [0.9, 5.6, 14.4], look: [0.8, 0.3, 2.6], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, 0.48, { top: `FIND ${D.target}`, big: "" });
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
