// s01 "Locker three" (frame 0): the Arrays film's locker corridor in the morning. Tara at the door with her slip; on
// "locker three" locker 3's door glows coral; on her line lockers 0, 1, 2 tick by in pale coral, as if she had to count.
import { camRig } from "./lib.js";
import D from "./data.js";
import { setup, member, line1, big, E, ramp, win, clamp, lerp, hud, text, tag } from "./arr.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx, { fogNear: 18, fogFar: 95 });
  const tara = member(W, "Tara", null), I = D.frames[0].vars.i; // the index on Tara's slip
  const slip = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [5.0, 2.3, 10.4], look: [2.0, 1.2, 0.8] },
    { t: 0.1, pos: [4.2, 2.1, 9.6], look: [1.8, 1.2, 0.8], d: 3.0 },
    { t: c("slip", 5) - 0.3, pos: [1.2, 1.9, 7.4], look: [1.4, 1.2, 0.7], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0006, bloom: 0.45 });
    // counting ticks on Tara's line: 0, 1, 2 light up one by one
    const tt = c("tara");
    const n = t < tt + 0.3 ? 0 : Math.min(I, 1 + Math.floor((t - tt - 0.3) / 0.45));
    const hot = [I, ...[...Array(I).keys()].slice(0, n)];
    cor.set(t, { camX: 2, clock: lerp(40, 41, clamp(t / DUR)), heroes: [{ k: I, glow: ramp(t, c("three"), 0.6), open: 0 }],
      labels: { from: 0, to: 9, op: 1, refDist: 6, hot: t >= c("three") ? hot : [], hotColor: P.coral } });
    const bob = Math.abs(Math.sin(t * 6)) * 0.05 * win(t, tt, tt + 2.0, 0.2);
    tara.set({ x: -0.45, z: 2.0, hop: bob, face: 1, scale: 1.3, refDist: 5, nameOp: win(t, c("same", 2), 1e9, 0.3) });
    text(slip, line1(P, `<div style="font-size:44px;color:${P.ink3}">Tara's slip</div>${big(`Locker ${I}`, P.coralInk)}`, { edge: P.coral, bw: 3 }));
    hud(slip, 960, 120, win(t, c("slip"), 1e9, 0.35), { ax: -50, scale: lerp(0.92, 1, ramp(t, c("slip"), 0.5, E.outBack)) });
  }
  return { W, frame };
}
