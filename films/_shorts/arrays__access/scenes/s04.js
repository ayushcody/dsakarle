// s04 "Read the box" (frame 3): the box at 1012 lifts and turns found-green; it holds 4. nums[3] = 4.
import { camRig } from "./lib.js";
import { setup, rig, rowCam, fposAt, frameAt, line1, counter, ruleCard, big, RZ, E, ramp, win, hud, text, tag } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), val = tag(W, "", { size: 40 }), low = tag(W, "", { size: 40 });
  const V = D.frames[3].vars;
  const cam = camRig([
    { t: 0, ...rowCam(1) },
    { t: 0.2, ...rowCam(0.94, 0.4, { ly: 0.6 }), d: 3.2 },
    { t: c("so", 5) - 0.3, ...rowCam(0.98, 0.2), d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0014, bloom: 0.42 });
    cor.set(t, { camX: 2, clock: 43 });
    const fp = fposAt(t, [[0, 2], [c("f3"), 3]], 0.8);
    const f = frameAt(fp), lift = 0.35 * ramp(t, c("holds") - 0.2, 0.6, E.outBack);
    r.set(t, fp, { ann: false, hot: V.i, addrOp: 1, addrOf: (i) => (i === 0 || i === V.i ? 1 : 0), addrHot: V.i,
      tweak: (v, d, slot) => (slot === V.i ? { ...d, lift: d.lift + lift } : d) });
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.1, 1e9, 0.3), { ax: -50 });
    text(val, counter(P, "value", String(V.value), { color: P.foundInk, edge: P.found }));
    hud(val, 1700, 330, win(t, c("holds"), 1e9, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - c("holds") - 0.3) / 0.4))) });
    text(low, line1(P, `${big(`nums[${V.i}]`, P.ink, 72)} ${big("=", P.ink3, 72)} ${big(V.value, P.foundInk, 72)}`, { edge: P.found }));
    hud(low, 960, 975, win(t, c("so") - 0.2, 1e9, 0.35), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
