// s02 "A stack of waiting days" (frame 0): on "On the site" the columns sink into the site's temps row (tiles, day index
// under each); on "answer starts as all zeros" the answer row slides in; the empty stack of waiting days appears on the
// right with Tara (top) beside it; Arjun steps behind the row (i). The Stage's three rules appear as they are named
// (anchors compare / pop / push).
import { camRig, bar } from "./lib.js";
import { setup, E, ramp, tag, hud, text, lerp } from "./stk.js";
import { rigOf, rowsOf, tara, arjun, TARA, BASE, X, ZR, T, BEHIND } from "./ng.js";
import { colH } from "./s01.js";
import D from "./data.js";

const RULES = ["compare", "pop", "push"];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const cols = T.map(() => bar(W, { w: 0.8, d: 0.8 }));
  const r = rigOf(W), rows = rowsOf(W), ta = tara(W), ar = arjun(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const m0 = c("site", 1.2);
  const cam = camRig([
    { t: 0, pos: [-2.9, 3.6, 14.2], look: [-3.6, 1.3, ZR] },
    { t: m0, pos: BASE.pos, look: BASE.look, d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.35 });
    const m = ramp(t, m0, 1.4, E.inOut);
    T.forEach((v, j) => cols[j].set({ x: X(j), z: ZR, h: Math.max(0.02, colH(v) * (1 - m)), color: P.stoneTop, edge: P.stoneEdge, fade: 1 - ramp(t, m0 + 1.0, 0.4) }));
    rows.set(t, 0, { tFade: () => ramp(t, m0 + 0.7, 0.6), idxOp: ramp(t, m0 + 1.2, 0.5), ansOp: ramp(t, c("answer", 4) - 0.1, 0.6) });
    r.set(t, 0, { fade: ramp(t, c("stack", 6) - 0.2, 0.8), idxOp: 0.6 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1, fade: ramp(t, c("stack", 6), 0.6), nameOp: ramp(t, c("stack", 6) + 0.6, 0.4) });
    ar.set({ x: X(0) - 0.9, z: ZR - BEHIND, scale: 1.55, face: 1, fade: ramp(t, m0 + 1.6, 0.6), nameOp: ramp(t, m0 + 2.0, 0.4) });
    RULES.forEach((k, i) => {
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:42px;width:600px;white-space:normal;text-align:center;font-weight:650;color:${P.ink};line-height:1.15">${D.anchors[k]}</div>`);
      const kk = ramp(t, c(k) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 620, 1010, kk, { ax: -50, ay: -100, scale: 0.96 + 0.04 * kk });
    });
    void lerp;
  }
  return { W, frame };
}
