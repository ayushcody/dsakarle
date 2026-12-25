// s04 "Spending" (frames 7-22): a third a, count 3 (7). The trace's predict on frame 7 (which-bucket): the next letter is
// m, code 109, which bucket? Held; answer (8): bucket 4, where r already is, so m is chained after it, count 1. Then
// Arjun's indigo hand walks t: check (the tray rings coral) and spend (a copy arcs up to t, the count drops), n 1→0,
// a 3→2, then g, a, r, a, m fast-forwarded with a step counter.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, ruleCard, predictCard, line1, mono, F, win, tag, hud, text } from "./ana.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 7);
  const cam = camRig([
    { t: 0, pos: [0.4, 12.6, 18.4], look: [0.4, 0.3, -2.0] },
    { t: 0.2, pos: [1.2, 12.2, 17.8], look: [1.0, 0.3, -2.0], d: c("p7", 4) },
    { t: c("f9", 12) - 0.6, pos: [0.4, 12.6, 18.6], look: [0.2, 0.3, -1.8], d: 3.0 },
  ]);
  const ff = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
  const K = [[0, 6], [c("f7"), 7], [c("f8"), 8], [c("f9"), 9], [c("f10"), 10], [c("f11"), 11], [c("f12"), 12], ...ff.map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.5);
    r.set(t, fp);
    const f = F[Math.round(fp)];
    text(rule, ruleCard(P, f.at));
    hud(rule, 700, 120, win(t, 0.1, c("p7") - 0.3, 0.3) + win(t, c("f8") + 2.2, 1e9, 0.3), { ax: -50 });
    text(pred, predictCard(P, q, t >= c("f8")));
    hud(pred, 680, 110, win(t, c("p7") - 0.2, c("f8") + 2.2, 0.35), { ax: -50 });
    text(vars, varsCard(P, f));
    hud(vars, 1860, 150, 1, { ax: -100 });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(F.length - 1))}`, { size: 48 }));
    hud(step, 960, 1060, win(t, 0.1, c("p7") - 0.3, 0.3) + win(t, c("f9") - 0.2, 1e9, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
