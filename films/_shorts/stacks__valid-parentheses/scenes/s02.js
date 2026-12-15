// s02 "Openers wait" (frame 0): on "we read the string" the brackets rise out of the laptop and land as the site's string
// row (s); the empty stack of open brackets appears on the right. Arjun takes i (left of the row), Tara takes top (beside
// the pile). The Stage's three rules appear as they are named, in its own words (anchors push / check / pop).
import { camRig } from "./lib.js";
import { setup, E, ramp, tag, hud, text, lerp, clamp } from "./stk.js";
import { rigOf, rowOf, tara, arjun, TARA, BASE, X, ZR, S, BEHIND } from "./br.js";
import D from "./data.js";

const RULES = ["push", "check", "pop"];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world, cant } = setup(ctx);
  const r = rigOf(W), row = rowOf(W), ta = tara(W), ar = arjun(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const m0 = c("read", 1.5);
  const cam = camRig([
    { t: 0, pos: [1.6, 2.0, 4.6], look: [2.6, 1.2, 0.5] },
    { t: m0 - 0.4, pos: BASE.pos, look: BASE.look, d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.35, laptop: 1, screen: 1 });
    const sc = cant.screen();
    row.set(t, 0, {
      pos: (j) => { const k = ramp(t, m0 + 0.1 + j * 0.18, 1.3, E.inOut); return [lerp(sc.x, X(j), k), lerp(sc.y + 0.4, 0, E.in(k)) + Math.sin(Math.PI * k) * 1.2, lerp(sc.z + 0.3, ZR, k)]; },
      scale: (j) => lerp(0.35, 1, ramp(t, m0 + 0.1 + j * 0.18, 1.3, E.inOut)),
      fade: (j) => ramp(t, m0 + j * 0.18, 0.3),
    });
    r.set(t, 0, { fade: ramp(t, m0 + 1.6, 0.8), idxOp: 0 });
    const ck = ramp(t, c("empty", 5) - 0.2, 1.0, E.inOut);
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1, fade: ck, nameOp: ramp(t, c("empty", 5) + 0.6, 0.4) });
    ar.set({ x: X(0) - 1.1, z: ZR - BEHIND, scale: 1.55, face: 1, fade: ramp(t, m0 + 2.0, 0.8), nameOp: ramp(t, m0 + 2.4, 0.4) });
    RULES.forEach((k, i) => {
      const a = D.anchors[k];
      const cut = a.indexOf(": "), name = cut < 0 ? a : a.slice(0, cut), rest = cut < 0 ? "" : a.slice(cut + 2);
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:40px;width:600px;white-space:normal;text-align:center;font-weight:650;color:${P.ink};line-height:1.15">
        <span style="color:${P.coralInk}">${name}:</span> ${rest}</div>`);
      const kk = ramp(t, c(k) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 620, 1010, kk, { ax: -50, ay: -100, scale: 0.96 + 0.04 * kk });
    });
    void clamp; void S;
  }
  return { W, frame };
}
