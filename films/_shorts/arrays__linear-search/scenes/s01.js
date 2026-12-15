// s01 "Where's the four?" (frame 0): the locker corridor, five closed lockers. Tara has a number, not an index: the
// trace's target, 4. She walks along the closed doors, looking.
import { camRig } from "./lib.js";
import { setup, member, line1, big, E, ramp, win, lerp, hud, text, tag } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx, { fogNear: 18, fogFar: 95 });
  const T = D.frames[0].vars.target, n = D.frames[0].cells.length;
  const tara = member(W, "Tara", null);
  const job = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [2.4, 2.3, 10.4], look: [2.0, 1.2, 0.6] },
    { t: 0.1, pos: [2.2, 2.1, 9.6], look: [2.0, 1.2, 0.6], d: 3.0 },
    { t: c("tara", 8) - 0.3, pos: [2.8, 1.95, 8.8], look: [1.8, 1.2, 0.8], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0006, bloom: 0.45 });
    cor.set(t, { camX: 2, clock: 10, labels: { from: 0, to: 7, op: 1, refDist: 6, opOf: (k) => (k < n ? 1 : 0.35) } });
    const walk = ramp(t, 0.4, 6.0, E.inOutSine);
    const tt = c("tara"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.25 : 0;
    tara.set({ x: lerp(-0.4, 0.6, walk), z: 2.3, face: 1, hop: hop + 0.04 * Math.abs(Math.sin(t * 6)) * (walk > 0 && walk < 1 ? 1 : 0), scale: 1.3, refDist: 6, nameOp: win(t, 1.2, 1e9, 0.3) });
    text(job, line1(P, `find ${big(T, P.coralInk, 84)} <span style="color:${P.ink3}">· no index</span>`, { edge: P.coral, bw: 3 }));
    hud(job, 960, 120, win(t, c("four") - 0.1, 1e9, 0.35), { ax: -50, scale: lerp(0.92, 1, ramp(t, c("four") - 0.1, 0.5, E.outBack)) });
  }
  return { W, frame };
}
