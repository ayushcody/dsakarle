// s01 "Add up to three" (frame 0): the road home. Six slabs rise with the trace's nums (2, -3, 4, 1, -2, 3) and pulse
// as they are named; Tara (lantern) and Arjun; on "add up to exactly three" a coral frame tries a stretch with
// "sum = 3?" (the trace's k). Tara's line (s01b): the negatives pulse coral.
import { camRig } from "./lib.js";
import { setup, rig, track, X, TZ, ARJUN, pin, tag, text, line1, mono, lerp, clamp, E, ramp, win } from "./ss.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), tr = track([[0, 0]]);
  const ask = tag(W, "", { size: 40 });
  const nT = [0, 1, 2, 3, 4, 5].map((i) => c("n" + i, 2 + i * 0.6));
  const q = c("exactly", 9), tt = c("tara", 12);
  const cam = camRig([
    { t: 0, pos: [X - 1.6, 3.0, 12.8], look: [X - 0.2, 0.7, 1.6] },
    { t: 0.1, pos: [X - 1.2, 3.1, 12.6], look: [X + 0.2, 0.7, 1.6], d: Math.max(3, nT[5]) },
    { t: q - 0.8, pos: [X + 0.4, 4.0, 14.6], look: [X + 0.4, 0.6, 1.6], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0016, bloom: 0.42 }); world(t, { glow: 0.1 });
    const walk = ramp(t, 0, 2.4, E.out), arIn = ramp(t, q - 1.2, 1.2, E.out);
    // the frame tries stretches: 0..2 (sum 3), then slides to 2..4
    const mv = ramp(t, q + 1.4, 0.5, E.inOut);
    const negHot = (i) => D.nums[i] < 0 && t > tt - 0.2 && t < tt + 2.4;
    r.set(t, tr(t), {
      noPtr: true, idxOp: 0, labelOp: 0, refDist: 11,
      numFade: (i) => ramp(t, 0.3 + i * 0.12, 0.45, E.outBack),
      numScale: (i) => 1 + 0.18 * Math.sin(Math.PI * clamp((t - nT[i]) / 0.45)) + (negHot(i) ? 0.1 * Math.sin(Math.PI * clamp((t - tt) / 0.5)) : 0),
      numRole: (i) => (negHot(i) ? "focus" : null),
      win: { a: lerp(0, 2, mv), b: lerp(2, 4, mv), fade: win(t, q, tt - 0.3, 0.3), color: P.coral },
      taraX: lerp(r.rw.numX(-0.2) - 1.7, r.rw.numX(-0.2), walk), plain: true, taraZ: TZ, taraHop: speakHop(t, tt, 0.3), names: win(t, 1.2, 1e9, 0.4),
      arjunX: lerp(ARJUN[0] - 3, ARJUN[0], arIn), arjunFade: arIn,
    });
    text(ask, line1(P, `sum = ${mono(D.k, P.coralInk)} ?`, { size: 52, edge: P.coral }));
    pin(W, ask, [r.rw.numX(lerp(1, 3, mv)), 1.9, 0], win(t, q, tt - 0.3, 0.3), { refDist: 11, minPx: 48 });
  }
  return { W, frame };
}
