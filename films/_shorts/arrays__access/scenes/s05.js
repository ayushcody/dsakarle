// s05 "One jump" (frame 3), the SIGNATURE: back in the corridor, Tara leaps from the door in ONE coral arc straight to
// locker 3 (the trace's i): lockers 0-2 stay untouched, locker 3's door swings open in coral light and the value the
// trace read (4) rises inside it in found-green. Index 0 or index 4 costs the same; time and space from the lesson.
import { camRig, line } from "./lib.js";
import { setup, member, line1, big, mono, E, ramp, win, clamp, lerp, hud, text, tag, pin } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx, { fogNear: 18, fogFar: 95 });
  const V = D.frames[3].vars, I = V.i, L = D.frames[0].cells.length - 1;
  const tara = member(W, "Tara", null);
  const X0 = -0.45, Z0 = 2.0, X1 = I + 0.62, Z1 = 1.0, H = 1.9;
  const arcAt = (s) => [lerp(X0, X1, s), 0.75 + H * Math.sin(Math.PI * s), lerp(Z0, Z1, s)];
  const arc = line(W, [...Array(25)].map((_, i) => arcAt(i / 24)), { color: P.coral, r: 0.03 });
  const val = tag(W, "", { font: "mono", size: 72, weight: 700 });
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [9.4, 2.0, 3.35], look: [1.0, 1.3, 0.9] },
    { t: 0.1, pos: [9.0, 1.95, 3.35], look: [1.2, 1.3, 0.9], d: 3.0 },
    { t: c("jump", 4) - 0.2, pos: [8.2, 1.8, 3.4], look: [1.8, 1.3, 0.9], d: 3.6 },
    { t: c("cost", 11) - 0.3, pos: [8.6, 2.0, 3.4], look: [1.4, 1.25, 0.9], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const tj = c("jump"), s = ramp(t, tj, 1.4, E.inOut), landed = t >= tj + 1.4;
    W.mood({ sun: 0.55, aperture: 0.0008, bloom: 0.48 + 0.12 * ramp(t, tj + 1.3, 0.6) });
    const ends = win(t, c("ends"), c("ends") + 2.4, 0.25) > 0.5;
    cor.set(t, { camX: 2, clock: 50, heroes: [{ k: I, glow: ramp(t, tj + 1.2, 0.5), open: 0.55 * ramp(t, tj + 1.5, 0.9, E.inOut) }],
      labels: { from: 0, to: 6, op: 1, refDist: 4, hot: [I, ...(ends ? [0, L] : [])], hotColor: P.coral } });
    arc.draw(s, 0.9 * (1 - ramp(t, c("cost") + 1.0, 0.8)));
    const p = arcAt(s);
    const tt = c("tara"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.25 : 0;
    tara.set({ x: p[0], y: Math.max(0, p[1] - 0.75) + hop, z: p[2], face: 1, scale: 1.3, refDist: 6, nameOp: 0 });
    text(val, `<span style="background:${P.found};color:#fff;border-radius:14px;padding:0 22px">${V.value}</span>`);
    pin(W, val, [I, 1.25 + 0.2 * ramp(t, tj + 1.9, 0.6, E.outBack), 0.4], ramp(t, tj + 1.9, 0.4), { refDist: 6, minPx: 72 });
    text(res, line1(P, `${big(`nums[${I}]`, P.ink, 72)} ${big("=", P.ink3, 72)} ${big(V.value, P.foundInk, 72)} <span style="color:${P.ink2}">· one jump</span>`, { edge: P.found }));
    hud(res, 960, 975, win(t, tj + 2.0, c("cost") - 0.2, 0.35), { ax: -50, ay: -50 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 60 }));
    hud(cost, 960, 975, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50, ay: -50 });
    void clamp;
  }
  return { W, frame };
}
