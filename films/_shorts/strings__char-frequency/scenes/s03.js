// s03 "Counting" (frames 2-6): Tara's teal hand walks s. Each letter rings coral, a copy arcs down into the tray its code
// picks (code % 5 on the card), and that letter's count ticks up: a 1 (bucket 2), n 1 (bucket 0), a 2, g 1 (bucket 3),
// r 1 (bucket 4), the last three fast-forwarded with a step counter.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, ruleCard, line1, mono, F, win, tag, hud, text } from "./ana.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.0, 12.4, 18.8], look: [0.0, 0.3, -0.2] },
    { t: 0.2, pos: [-0.6, 12.2, 17.6], look: [-0.4, 0.3, -2.0], d: c("f3", 6) },
    { t: c("faster", 8) - 0.2, pos: [0.4, 12.6, 18.4], look: [0.4, 0.3, -2.0], d: 3.0 },
  ]);
  const K = [[0, 1], ...[2, 3, 4, 5, 6].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.75);
    r.set(t, fp);
    const f = F[Math.round(fp)];
    text(rule, ruleCard(P, f.at));
    hud(rule, 700, 120, win(t, 0.2, 1e9, 0.3), { ax: -50 });
    text(vars, varsCard(P, f));
    hud(vars, 1860, 150, win(t, c("f2") - 0.2, 1e9, 0.3), { ax: -100 });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(F.length - 1))}`, { size: 48 }));
    hud(step, 960, 1060, win(t, c("faster") - 0.2, 1e9, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
