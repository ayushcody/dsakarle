// s01 "A hole in the row" (frame 0): the locker corridor, lockers 0-4 packed side by side. Tara wants to remove the 3
// (the trace's index 1); its plate lights red, and on "there's a hole" locker 1's door swings open, empty.
import { camRig } from "./lib.js";
import { setup, member, line1, big, E, ramp, win, lerp, hud, text, tag } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx, { fogNear: 18, fogFar: 95 });
  const F0 = D.frames[0], AT = F0.vars.i, V = F0.cells[AT];
  const tara = member(W, "Tara", null);
  const job = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [2.4, 2.3, 10.4], look: [2.0, 1.2, 0.6] },
    { t: 0.1, pos: [2.2, 2.1, 9.6], look: [2.0, 1.2, 0.6], d: 3.0 },
    { t: c("tara", 8) - 0.3, pos: [1.0, 1.95, 8.8], look: [1.2, 1.2, 0.8], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0006, bloom: 0.45 });
    const lit = t >= c("remove");
    cor.set(t, { camX: 2, clock: 20, heroes: [{ k: AT, glow: 0, open: 0.45 * ramp(t, c("hole"), 0.8) }],
      labels: { from: 0, to: 7, op: 1, refDist: 6, opOf: (k) => (k < F0.cells.length ? 1 : 0.35), hot: lit ? [AT] : [], hotColor: P.error } });
    const tt = c("tara"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.25 : 0;
    tara.set({ x: lerp(-0.5, -0.25, ramp(t, 0.3, 3)), z: 2.3, face: 1, hop, scale: 1.3, refDist: 6, nameOp: win(t, 1.2, 1e9, 0.3) });
    text(job, line1(P, `delete ${big(V, P.error, 84)} at index ${big(AT, P.ink, 84)}`, { edge: P.error, bw: 3 }));
    hud(job, 960, 120, win(t, c("remove") - 0.1, 1e9, 0.35), { ax: -50, scale: lerp(0.92, 1, ramp(t, c("remove") - 0.1, 0.5, E.outBack)) });
  }
  return { W, frame };
}
