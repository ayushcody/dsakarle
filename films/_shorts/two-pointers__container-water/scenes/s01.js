// s01 "The most water" (frame 0): nine wooden boards stand in front of the toy stall; each rises as its height is named
// (the preset's heights). On "only up to the shorter board" rain fills the gap between the two end boards up to the
// shorter one (trace frame 1's container, walls 1 and 7). Tara walks up with her question (s01b).
import { camRig } from "./lib.js";
import { setup, rig, line1, mono, X, N, WZ, E, ramp, win, lerp, clamp, tag, hud, text } from "./tp.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const ask = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.6, 3.2, 17.0], look: [-0.6, 1.5, WZ - 0.5] },
    { t: 0.1, pos: [0, 3.2, 17.4], look: [0, 1.3, WZ - 0.5], d: c("tara", 11) - 0.6 },
    { t: c("tara", 11) - 0.5, pos: [-1.8, 2.8, 14.2], look: [-1.8, 1.3, WZ], d: 2.6 },
  ]);
  const L0 = c("one", 3), L1 = c("seven", 7);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3 * (1 - ramp(t, 4, 6)) + 0.12 });
    const wk = ramp(t, 0, 2.4, E.out), th = c("tara", 11);
    r.set(t, 0, {
      rise: (i) => Math.max(0.06, ramp(t, lerp(L0, L1, i / (N - 1)) - 0.15, 0.6, E.outBack)),
      water: ramp(t, c("shorter"), 0.4), waterH: ramp(t, c("shorter"), 1.4, E.out), markers: 0, idxOp: 0,
      taraAt: { x: lerp(X(0) - 3.6, X(0) - 1.1, wk), face: 1, hop: Math.abs(Math.sin(t * 7)) * 0.07 * (1 - wk) + 0.25 * (t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) : 0), nameOp: 0 },
      arjunAt: { x: X(N - 1) + 1.1, face: -1, nameOp: 0 },
    });
    text(ask, line1(P, `Which two hold the ${mono("most water", P.waterInk)}?`, { size: 54, weight: 700, edge: P.coral, bw: 3 }));
    hud(ask, 960, 120, win(t, th, 1e9, 0.35), { ax: -50 });
    void clamp;
  }
  return { W, frame };
}
