// s04 "Which side?" (frames 4-6): mid on index 5 (4). The trace's predict on frame 4 (min-side) replaces the rule card
// with its own question and options, held through the 2.5 s gap; the answer turns green; 1 < 2 rings coral (5); keep
// mid: hi = mid = 5, index 6 sinks, candidates 3 -> 2 (6).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, F, win, ramp, clamp, tag, hud, text } from "./ss.js";
import { ruleCard, counter, codeLine, predictCard } from "./hud.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W, { cmpFocus: true });
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 4);
  const K = [[0, 3], ...[4, 5, 6].map((n) => [c("f" + n), n])];
  const ans = c("ans");
  const X = r.X;
  const cam = camRig([
    { t: 0, pos: [1.4, 4.4, 12.8], look: [1.4, 0.6, 0.8] },
    { t: 0.2, pos: [X(5), 4.0, 11.8], look: [X(5), 0.7, 0.9], d: c("p4", 6) },
    { t: ans + 0.3, pos: [X(4.5) - 0.4, 4.2, 12.4], look: [X(4.5) - 0.4, 0.7, 0.9], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.14 });
    const fp = fposAt(t, K, 0.7);
    r.set(t, fp, { nameOp: 0 });
    const k = Math.min(6, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 110, win(t, 0, c("p4") - 0.3, 0.3) + win(t, ans + 2.0, 1e9, 0.3), { ax: -50 });
    text(pred, predictCard(P, q, t >= ans));
    hud(pred, 960, 100, win(t, c("p4") - 0.2, ans + 2.0, 0.35), { ax: -50 });
    text(cnt, counter(P, [["nums[hi]", String(D.nums[f.vars.hi]), P.indigo], [D.gaugeLabel.toLowerCase(), String(f.gauge)]]));
    hud(cnt, 1860, 150, 1 - win(t, c("p4") - 0.2, ans + 2.0, 0.3), { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - c("f6") - 0.3) / 0.4)) });
    text(code, codeLine(P, f));
    hud(code, 960, 950, 1, { ax: -50, ay: -50 });
  }
  return { W, frame };
}
