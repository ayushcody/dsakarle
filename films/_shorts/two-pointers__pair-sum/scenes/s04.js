// s04 "Faster" (frames 7-11): fast-forward with a step counter: 4 + 10 = 14 (7), left onto 6 (8); 6 + 10 = 16 (9),
// left onto 8 (10); 8 + 10 rings coral (11).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, counterRows, ruleCard, line1, mono, sumHtml, F, LAST, win, tag, hud, text } from "./tp.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.2, 3.2, 13.0], look: [0.2, 1.4, 0] },
    { t: 0.2, pos: [1.0, 3.0, 12.0], look: [1.0, 1.35, 0], d: c("f11", 7) + 0.6 },
  ]);
  const K = [[0, 6], ...[7, 8, 9, 10, 11].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.55);
    r.set(t, fp, { rowName: 0 });
    const k = Math.min(11, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.1, 1e9, 0.3), { ax: -50 });
    text(vars, varsCard(P, counterRows(P, f)));
    hud(vars, 1860, 150, 1, { ax: -100 });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(LAST))} <span style="color:${P.ink3};margin:0 10px">·</span> ${sumHtml(P, k, { verdict: false })}`, { size: 56 }));
    hud(step, 960, 950, win(t, 0.2, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
