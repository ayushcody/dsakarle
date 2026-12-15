// s03 "Filling up" (frames 1-8): the first push at full pace: room (frame 1: the coral 7 hovers over slot 0, size 0 <
// capacity 4), write (frame 2: 7 drops into index 0, Tara steps to 1). Then fast-forward with a step counter: 3, 5, 8
// (frames 3-8), until size 4 and every slot is taken.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, counterCard, ruleCard, line1, mono, F, E, ramp, win, tag, hud, text } from "./vec.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.6, 4.8, 10.6], look: [-1.8, 0.5, -0.4] },
    { t: 0.2, pos: [-2.6, 4.2, 9.4], look: [-3.0, 0.7, -0.2], d: c("faster", 6) },
    { t: c("faster", 6) - 0.2, pos: [-1.4, 4.8, 10.8], look: [-1.6, 0.7, -0.2], d: 3.0 },
  ]);
  const K = [[0, 0], ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [c("f" + n), n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3 });
    const fp = fposAt(t, K, t > c("faster") ? 0.5 : 0.8);
    r.set(t, fp);
    const f = F[Math.min(8, Math.round(fp))];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f1") - 0.2, 1e9, 0.3), { ax: -50 });
    text(cnt, counterCard(P, f));
    hud(cnt, 1840, 150, 1, { ax: -100 });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(F.length - 1))}`, { size: 48 }));
    hud(step, 960, 930, win(t, c("faster") - 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
    void E; void ramp;
  }
  return { W, frame };
}
