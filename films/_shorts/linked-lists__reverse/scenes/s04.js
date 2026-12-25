// s04 "Faster" (frames 6-12): the same three moves, fast-forwarded with a visible step counter. advance (6), save (7),
// flip 3 -> 2 (8), advance (9), save with nxt = null (10, the flag lands on the right null), flip 4 -> 3 (11), advance (12):
// Tara lands on 4 and Arjun steps off the end onto null.
import { tag, hud, text, camRig } from "./lib.js";
import { fair, line1, counter, mono } from "./fair.js";
import { setup, rig, fposAt, E, ramp, win, clamp } from "./rev.js";
import { ruleCard } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), turned = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.2, 5.6, 17.6], look: [0.0, 0.9, 0] },
    { t: 0.3, pos: [0.8, 5.4, 17.0], look: [0.8, 0.9, 0], d: c("f12", 14) - 0.3 },
    { t: c("f12", 14), pos: [1.6, 5.0, 15.8], look: [1.8, 1.0, 0], d: 2.4 },
  ]);
  const K = [5, 6, 7, 8, 9, 10, 11, 12];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.65, storm: 0.12, aperture: 0.0005, bloom: 0.47 }); fr.set(t, { glow: 0.5, dark: 0.16 });
    const fp = fposAt(t, K.map((k, i) => [i ? c("f" + k) : 0, k]), 0.6);
    r.set(t, fp);
    const f = D.frames[Math.min(12, Math.round(fp))];
    text(rule, ruleCard(P, f));
    hud(rule, 960, 120, win(t, c("f6") - 0.2, c("f12") + 1.6, 0.3), { ax: -50 });
    text(turned, counter(P, "arrows turned", `${f.turned} / ${D.turnedMax}`, { size: 76, color: f.turned === D.turnedMax ? P.foundInk : P.coralInk, edge: f.turned === D.turnedMax ? P.found : P.coral }));
    hud(turned, 1700, 150, win(t, 0.2, 1e9, 0.3), { ax: -50, ay: -50 });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(D.frames.length - 1))}`, { size: 48 }));
    hud(step, 960, 900, win(t, c("faster") - 0.1, c("f12") + 1.6, 0.3), { ax: -50, ay: -50 });
    void E; void clamp; void ramp;
  }
  return { W, frame };
}
