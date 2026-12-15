// s05 "Found" (frame 8), the SIGNATURE: the camera glides low round the far end of the row; a coral scan beam sweeps
// along the boxes Tara looked at (index 0 -> the result) and stops dead on the found-green 4 under her feet, while the
// last box stays untouched beyond it. Result and slots checked from the trace; time and space from the lesson.
import { camRig, beam } from "./lib.js";
import { setup, rig, rowCam, member, fposAt, frameAt, line1, ruleCard, mono, big, RZ, E, ramp, win, lerp, hud, text, tag } from "./arr.js";
import { taraAt, targetCard } from "./walk.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W), tara = member(W, "Tara", "i");
  const scan = beam(W, P.coral, { r: 0.05 });
  const rule = tag(W, "", { size: 40 }), card = tag(W, "", { size: 40 }), low = tag(W, "", { size: 40 });
  const R = D.result, last = D.frames[0].cells.length - 1;
  const cam = camRig([
    { t: 0, ...rowCam(0.9, 0.7, { ly: 0.95 }) },
    { t: c("after", 3) - 0.4, pos: [7.4, 1.9, RZ + 4.2], look: [1.8, 0.9, RZ], d: 3.8, e: E.inOut },
    { t: c("cost", 11) - 0.3, ...rowCam(1.0, 0.2, { ly: 1.0 }), d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.4, aperture: 0.001, bloom: 0.44 + 0.1 * ramp(t, c("after") + 1.5, 0.8) });
    cor.set(t, { camX: 2, clock: 15 });
    const fp = fposAt(t, [[0, 7], [c("f8"), 8]], 0.6);
    const f = frameAt(fp);
    r.set(t, fp, { ptrOp: 0, ann: false, tweak: (v, d, slot) => (slot === last ? { ...d, tint: "#9C948A", tintK: 0.25 * ramp(t, c("never"), 0.6) } : d) });
    const p = taraAt(fp);
    const tt = c("tara"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.3 : 0;
    tara.set({ ...p, y: p.y + hop, face: 1, scale: 1.2, refDist: 10, nameOp: 0 });
    const sw = ramp(t, c("after") + 0.4, 2.2, E.inOut);
    scan.set({ x0: -0.5, x1: lerp(-0.5, R, sw), y: 1.2, z: RZ, fade: win(t, c("after") + 0.4, c("cost") + 0.5, 0.3) });
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f8") - 0.1, c("after") - 0.4, 0.3), { ax: -50 });
    text(card, targetCard(P, f, { gColor: P.coralInk, edge: P.found }));
    hud(card, 1850, 360, win(t, 0.1, 1e9, 0.3), { ax: -100, ay: -50 });
    const costOn = t >= c("cost") - 0.2;
    text(low, costOn
      ? line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 60 })
      : line1(P, `found at index ${big(R, P.foundInk, 72)}`, { edge: P.found, size: 52 }));
    hud(low, 960, 975, win(t, c("f8") + 0.2, 1e9, 0.35), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
