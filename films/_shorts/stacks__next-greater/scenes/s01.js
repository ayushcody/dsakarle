// s01 "How long until warmer?" (frame 0): in front of the canteen, the preset's eight temperatures rise one by one as
// stone columns (height from the reading), each with its reading on top; Arjun walks along them and asks (s01b).
import { camRig, bar } from "./lib.js";
import { setup, member, hopAt, E, ramp, win, pin, tag, lerp } from "./stk.js";
import { T, X, ZR } from "./ng.js";

export const colH = (v) => (v - 64) * 0.2;
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const cols = T.map(() => bar(W, { w: 0.8, d: 0.8 }));
  const labs = T.map((v) => tag(W, String(v), { font: "mono", size: 52, weight: 700, color: P.ink }));
  const ar = member(W, "Arjun", "");
  const rise = (j) => 0.1 + j * 0.28;
  const cam = camRig([
    { t: 0, pos: [-2.6, 3.6, 14.4], look: [-3.4, 1.3, ZR] },
    { t: 0.1, pos: [-2.0, 3.8, 15.0], look: [-3.2, 1.4, ZR], d: c("arjun", 8) },
    { t: c("arjun", 8) - 0.4, pos: [-2.9, 3.6, 14.2], look: [-3.6, 1.3, ZR], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3 });
    T.forEach((v, j) => {
      const k = ramp(t, rise(j), 0.6, E.outBack), h = Math.max(0.05, colH(v) * k);
      cols[j].set({ x: X(j), z: ZR, h, color: P.stoneTop, edge: P.stoneEdge });
      pin(W, labs[j], [X(j), h + 0.35, ZR], ramp(t, rise(j) + 0.3, 0.3), { refDist: 9 });
    });
    const walk = ramp(t, 0.2, Math.max(2, c("arjun", 8) - 1), E.inOut);
    ar.set({ x: lerp(X(0) - 1.2, X(4) + 0.5, walk), z: ZR + 1.3, y: hopAt(t, c("arjun")), hop: walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 7)) * 0.05 : 0, scale: 1.55, face: 1, nameOp: 0 });
    void win;
  }
  return { W, frame };
}
