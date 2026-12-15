// s01 "Home the other way" (frame 0): closing time at the fair. The train 1 2 3 4 on its track; on "four in front" a
// coral pill over carriage 4; on "knows only the one after it" each coupling lights coral in turn. Tara pipes up (s01b).
import { tag, hud, pin, text, camRig } from "./lib.js";
import { fair, line1, mono } from "./fair.js";
import { setup, rig, X, E, ramp, win, clamp } from "./rev.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const front = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.6, 4.4, 17.6], look: [-0.6, 1.3, 0] },
    { t: 0.2, pos: [-0.4, 4.0, 16.2], look: [-0.6, 1.2, 0], d: c("four", 5) },
    { t: c("knows", 7) - 0.3, pos: [-0.6, 4.6, 15.8], look: [-0.4, 1.0, 0], d: 3.2 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, 0.5, 6);
    W.mood({ sun: 0.75, storm: 0.1, aperture: 0.0006, bloom: 0.45 + 0.15 * glow }); fr.set(t, { glow: 0.4 * glow, dark: 0.12 });
    const lh = clamp((t - c("knows", 1e9) - 0.6) / 0.45, 0, 4.2);
    const tt = c("tara", 1e9), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.3 : 0;
    r.set(t, 0, { car: 1, linkHot: lh, nameOp: 0, flagOp: 0,
      taraAt: { x: X(0) - 2.0, y: hop, z: 2.3, face: 1, nameOp: 0 }, arjunAt: { x: X(0) - 1.0, z: 2.6, face: -1, nameOp: 0 } });
    text(front, line1(P, `home: ${mono("4", P.coralInk)} in front`, { size: 52, edge: P.coral }));
    pin(W, front, [X(3), 3.3, 0], win(t, c("four", 1e9), c("tara", 1e9) - 0.2, 0.35), { refDist: 14, minPx: 44 });
  }
  return { W, frame };
}
