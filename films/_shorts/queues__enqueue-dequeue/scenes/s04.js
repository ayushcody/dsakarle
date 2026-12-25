// s04 "The wrap" (frames 8-9): 8 drops onto slot 5, the last (frame 8); the trace's predict on frame 8 (where-back-goes:
// which slot gets 3?) replaces the rule card, held 2.5 s; the answer (frame 9): back arcs over the row from 5 to 0 and 3 lands.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, F } from "./cq.js";
import { counter, ruleCard, predictCard, mono, fposAt, win, ramp } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd, fr, c } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), used = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const Q = D.predicts.find((p) => p.frame === 8);
  const cam = camRig([
    { t: 0, pos: [1.2, 6.0, 12.0], look: [1.2, 1.3, 0.3] },
    { t: 0.3, pos: [1.8, 5.8, 11.4], look: [1.6, 1.3, 0.3], d: Math.max(2.5, c("p8", 5) - 0.6) },
    { t: c("p8", 5) + 0.4, pos: [0.2, 6.6, 13.0], look: [0.0, 1.5, 0.3], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0006, bloom: 0.48 }); bd.set(t, { glow: 0.2 }); fr.set(t, { glow: 0.25 });
    const fp = fposAt(t, [[0, 7], [c("f8"), 8], [c("f9"), 9]], 1.0);
    r.set(t, fp);
    const f = F[Math.round(fp)];
    text(rule, ruleCard(P, D.anchors[f.at]));
    hud(rule, 960, 120, win(t, 0.2, c("p8") - 0.3, 0.3), { ax: -50 });
    const g = f.gauge;
    text(used, counter(P, g.label, `${g.value} / ${g.max}`, { size: 76 }));
    hud(used, 1830, 300, win(t, 0.2, 1e9, 0.3), { ax: -100, ay: -50 });
    const ans = t >= c("f9");
    text(pred, predictCard(P, Q.prompt, `slot ${mono(String(Q.answer), P.foundInk)} <span style="font-size:46px;color:${P.ink2}">· ${mono(`(${F[8].back} + 1) % ${D.K} = ${F[9].back}`)}</span>`, ans));
    hud(pred, 960, 110, win(t, c("p8") - 0.2, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, c("p8") - 0.2, 0.4) });
  }
  return { W, frame };
}
