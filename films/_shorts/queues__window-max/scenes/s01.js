// s01 "Biggest of three" (frame 0): Arjun's stall board at the fair: the eight scores rise as paper tiles in front of the
// stalls; a coral window of three (k from the preset) slides along them on "every three in a row". Tara asks (s01b).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, X, N } from "./wm.js";
import { line1, mono, speakHop, ramp, win, E, clamp } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd, fr, c } = setup(ctx);
  const r = rig(W);
  const ask = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.6, 4.4, 12.6], look: [-0.4, 0.9, 0.4] },
    { t: 0.2, pos: [-0.4, 5.0, 13.0], look: [0, 0.8, 0.6], d: c("three", 5) },
    { t: c("tara", 8) - 0.4, pos: [0, 6.2, 12.8], look: [0, 1.0, 1.0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0007, bloom: 0.45 }); bd.set(t, { glow: 0 }); fr.set(t, { glow: 0.1 });
    const rise = D.nums.map((_, i) => ramp(t, 0.1 + i * 0.08, 0.5, E.outBack));
    // the window of k slides once along the row: start 0 .. N - k
    const s = (N - D.k) * clamp((t - c("three")) / 3.2), st = Math.round(s);
    r.set(t, 0, { rise, deque: 0, win: { start: st, end: st + D.k - 1 }, winOp: win(t, c("three") - 0.2, c("tara") + 0.5, 0.3),
      taraAt: { x: X(0) - 1.1, z: 2.0, face: 1, nameOp: 0, hop: speakHop(t, c("tara")) }, arjunAt: { x: X(N - 1) + 1.1, z: 2.0, face: -1, nameOp: 0 } });
    text(ask, line1(P, `the biggest of every ${mono(String(D.k), P.coralInk)} in a row?`, { size: 52, edge: P.coral }));
    hud(ask, 960, 120, win(t, c("three") + 0.2, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
