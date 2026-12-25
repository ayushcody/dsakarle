// s02 "Open bars" (frame 0): on "the piles are bars" the plate piles fade as the site's bars grow to the trace's heights
// (value on top, index below); the empty stack of open bars appears on the right with Tara (top) beside it; Arjun takes
// the current bar (i). The Stage's rules appear as they are named (anchors compare / pop / measure).
import { camRig } from "./lib.js";
import { plate } from "./world.js";
import { setup, E, ramp, tag, hud, text } from "./stk.js";
import { rigOf, histOf, tara, arjun, TARA, BASE, X, ZR, AZ, H } from "./lr.js";
import D from "./data.js";

const RULES = ["compare", "pop", "measure"];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const RIMS = [P.water, P.amber, "#8C6A56", P.coral, "#9A7B4F", P.teal];
  const piles = H.map((v, j) => [...Array(v)].map((_, k) => plate(W, RIMS[(j + k) % RIMS.length], { r: 0.42, h: 0.1 })));
  const r = rigOf(W), hist = histOf(W), ta = tara(W), ar = arjun(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const m0 = c("bars", 2);
  const cam = camRig([
    { t: 0, pos: [-3.6, 3.4, 12.2], look: [-3.8, 1.0, ZR] },
    { t: m0 - 0.6, pos: BASE.pos, look: BASE.look, d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.35 });
    const g = ramp(t, m0, 1.2, E.inOut);
    piles.forEach((pl) => pl.forEach((p, k) => p.set({ x: 0, y: 0, z: 0, fade: 0 })));
    piles.forEach((pl, j) => pl.forEach((p, k) => p.set({ x: X(j), y: k * 0.11, z: ZR, fade: 1 - ramp(t, m0, 0.5) })));
    hist.set(t, 0, { grow: () => g, barOp: ramp(t, m0, 0.3), valOp: ramp(t, m0 + 1.0, 0.4), idxOp: ramp(t, m0 + 1.0, 0.4) });
    r.set(t, 0, { fade: ramp(t, c("stack", 4) - 0.2, 0.8), idxOp: 0.6 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1, fade: ramp(t, c("stack", 4), 0.6), nameOp: ramp(t, c("stack", 4) + 0.6, 0.4) });
    ar.set({ x: X(0) - 1.0, z: AZ, scale: 1.55, face: 1, fade: ramp(t, c("stack", 4) + 0.6, 0.6), nameOp: ramp(t, c("stack", 4) + 1.0, 0.4) });
    RULES.forEach((k, i) => {
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:42px;width:600px;white-space:normal;text-align:center;font-weight:650;color:${P.ink};line-height:1.15">${D.anchors[k]}</div>`);
      const kk = ramp(t, c(k) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 620, 1010, kk, { ax: -50, ay: -100, scale: 0.96 + 0.04 * kk });
    });
  }
  return { W, frame };
}
