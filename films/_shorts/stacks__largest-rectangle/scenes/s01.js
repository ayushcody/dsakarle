// s01 "Six piles" (frame 0): after lunch, six piles of plates (the Stacks film's own plates) rise plate by plate in front
// of the canteen to the preset's heights 2 1 5 6 2 3; Tara walks along them and asks (s01b).
import { camRig } from "./lib.js";
import { plate } from "./world.js";
import { setup, member, hopAt, E, ramp, lerp } from "./stk.js";
import { H, X, ZR } from "./lr.js";

export const PH = 0.42;                                        // one plate per height unit, spaced to match the bars
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const RIMS = [P.water, P.amber, "#8C6A56", P.coral, "#9A7B4F", P.teal];
  const piles = H.map((v, j) => [...Array(v)].map((_, k) => plate(W, RIMS[(j + k) % RIMS.length], { r: 0.42, h: 0.1 })));
  const ta = member(W, "Tara", "");
  const cam = camRig([
    { t: 0, pos: [-3.4, 3.4, 12.0], look: [-3.6, 1.0, ZR] },
    { t: 0.1, pos: [-2.8, 3.6, 12.8], look: [-3.4, 1.1, ZR], d: c("tara", 7) },
    { t: c("tara", 7) - 0.4, pos: [-3.6, 3.4, 12.2], look: [-3.8, 1.0, ZR], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3 });
    piles.forEach((pl, j) => pl.forEach((p, k) => {
      const t0 = 0.1 + j * 0.25 + k * 0.12, kk = ramp(t, t0, 0.4, E.outBack);
      p.set({ x: X(j), y: k * PH * 0.26 * 0 + k * 0.11 + (1 - kk) * 0.5, z: ZR, fade: ramp(t, t0, 0.2) });
    }));
    const walk = ramp(t, 0.3, Math.max(2, c("tara", 7) - 1), E.inOut);
    ta.set({ x: lerp(X(0) - 1.1, X(3) + 0.6, walk), z: ZR + 1.3, y: hopAt(t, c("tara")), hop: walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 7)) * 0.05 : 0, scale: 1.55, face: 1, nameOp: 0 });
  }
  return { W, frame };
}
