// s03 "Popping" (frames 1-8): the first pop and check at full pace: pop (frame 1: the 5 greys out, Tara steps back to 8),
// check (frame 2: 8 > 16 ÷ 4 = 4, keep). Then fast-forward with a step counter: 6, 2, 8 grey out (frames 3-8), size 5.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, counterCard, ruleCard, line1, mono, F, win, tag, hud, text } from "./vec.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.2, 6.0, 14.6], look: [0.2, 0.3, -0.2] },
    { t: 0.2, pos: [1.0, 4.6, 10.4], look: [1.0, 0.5, -0.4], d: c("faster", 6) },
    { t: c("faster", 6) - 0.2, pos: [-0.2, 5.0, 11.4], look: [-0.2, 0.4, -0.3], d: 3.0 },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, t > c("faster") ? 0.5 : 0.8);
    r.set(t, fp);
    const f = F[Math.min(8, Math.round(fp))];
    text(rule, ruleCard(P, f));
    hud(rule, 820, 120, win(t, c("f1") - 0.2, 1e9, 0.3), { ax: -50 });
    text(cnt, counterCard(P, f));
    hud(cnt, 1840, 150, 1, { ax: -100 });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(F.length - 1))}`, { size: 48 }));
    hud(step, 1840, 930, win(t, c("faster") - 0.1, 1e9, 0.3), { ax: -100, ay: -50 }); // under the counter card, clear of Tara's pill
  }
  return { W, frame };
}
