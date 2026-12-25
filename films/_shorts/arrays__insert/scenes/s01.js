// s01 "Room for eight" (frame 0): the locker corridor; seven lockers, the first five full (the trace's gauge 5 / 7).
// Arjun walks in from the right holding up his 8 (the trace's value); on "index two" locker 2's plate lights coral.
import { camRig } from "./lib.js";
import { setup, member, counter, E, ramp, win, clamp, lerp, hud, text, tag } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx, { fogNear: 18, fogFar: 95 });
  const F0 = D.frames[0], G = F0.gauge, AT = F0.vars.i;
  const arjun = member(W, "Arjun", null), tara = member(W, "Tara", null);
  const gauge = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [3.4, 2.3, 10.6], look: [3.0, 1.2, 0.6] },
    { t: 0.1, pos: [3.2, 2.1, 9.8], look: [3.0, 1.2, 0.6], d: 3.0 },
    { t: c("arjun", 8) - 0.3, pos: [3.8, 1.9, 8.6], look: [3.4, 1.15, 0.8], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0006, bloom: 0.45 });
    const fullN = t < c("full") ? 0 : Math.min(G.value, 1 + Math.floor((t - c("full")) / 0.25));
    const hot = [...Array(fullN).keys()];
    const two = t >= c("two");
    cor.set(t, { camX: 3, clock: 30, labels: { from: 0, to: 8, op: 1, refDist: 6, opOf: (k) => (k < G.max ? 1 : 0.35), hot: two ? [AT] : hot, hotColor: two ? P.coral : P.teal } });
    const walk = ramp(t, 0.2, 3.2, E.out);
    const tt = c("arjun"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.25 : 0;
    arjun.set({ x: lerp(9.0, 5.7, walk), z: 2.2, face: -1, hop: hop + 0.05 * Math.abs(Math.sin(t * 6)) * (1 - walk), scale: 1.3, refDist: 7, carry: String(F0.vars.value), nameOp: win(t, 1.5, 1e9, 0.3) });
    tara.set({ x: -0.3, z: 2.1, face: 1, scale: 1.3, refDist: 7, nameOp: win(t, 1.5, 1e9, 0.3) });
    text(gauge, counter(P, G.label, `${G.value} / ${G.max}`));
    hud(gauge, 1700, 330, win(t, c("seven"), 1e9, 0.3), { ax: -50, ay: -50 });
    void clamp;
  }
  return { W, frame };
}
