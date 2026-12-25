// s01 "Six slabs" (frame 0): morning on the road to the market. Tara walks in; six slabs rise with the trace's nums
// (3, -1, 4, 1, 5, 9) as they are named; Arjun arrives and a coral frame hops over the trace's three query stretches
// (2..4, 0..1, 3..5) with "sum?". Tara asks (s01b).
import { camRig } from "./lib.js";
import { setup, rig, track, X, TARA, ARJUN, pin, tag, text, line1, mono, lerp, clamp, E, ramp, win } from "./rs.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), tr = track([[0, 0]]);
  const ask = tag(W, "", { size: 40 });
  const nT = [0, 1, 2, 3, 4, 5].map((i) => c("n" + i, 2 + i * 0.6));
  const st = c("stretch", 9), Q = D.queries, qT = (k) => st + 0.2 + k * 1.1;
  const cam = camRig([
    { t: 0, pos: [X - 3.8, 2.9, 12.8], look: [X - 2.2, 0.7, 1.4] },
    { t: 0.1, pos: [X - 3.4, 3.0, 12.6], look: [X - 1.8, 0.7, 1.4], d: Math.max(3, nT[5]) },
    { t: c("arjun", 8) - 0.6, pos: [X - 0.35, 3.8, 15.2], look: [X - 0.35, 0.6, 1.4], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.7, aperture: 0.0016, bloom: 0.42 }); world(t, { glow: 0.1 });
    const walk = ramp(t, 0.0, 2.4, E.out), arIn = ramp(t, c("arjun", 8) - 0.6, 1.2, E.out);
    // the frame over the asked stretch: hops 2..4 -> 0..1 -> 3..5 (the trace's queries)
    const k = t < qT(1) ? 0 : t < qT(2) ? 1 : 2, kk = Math.max(0, k - 1);
    const mv = k === 0 ? 1 : ramp(t, qT(k) - 0.35, 0.35, E.inOut);
    const a = lerp(Q[kk][0], Q[k][0], mv), b = lerp(Q[kk][1], Q[k][1], mv);
    r.set(t, tr(t), {
      noPtr: true, idxOp: 0, tickOp: 0, labelOp: 0, refDist: 11,
      preFade: () => 0,
      numFade: (i) => ramp(t, 0.3 + i * 0.12, 0.45, E.outBack),
      numScale: (i) => 1 + 0.18 * Math.sin(Math.PI * clamp((t - nT[i]) / 0.45)),
      win: { a, b, fade: win(t, st, c("tara", 1e9) + 0.6, 0.3), color: P.coral },
      taraX: lerp(TARA[0] - 1.6, TARA[0], walk), taraHop: speakHop(t, c("tara"), 0.3) + Math.abs(Math.sin(t * 7.5)) * 0.05 * (walk < 0.98 ? 1 : 0),
      arjunX: lerp(ARJUN[0] + 4, ARJUN[0], arIn), arjunFade: arIn, names: win(t, 1.6, 1e9, 0.4),
    });
    text(ask, line1(P, `${mono(`sum(${Q[k][0]}..${Q[k][1]})`, P.coralInk)} ?`, { size: 52, edge: P.coral }));
    pin(W, ask, [r.rw.numX((a + b) / 2), 1.9, 0], win(t, st, c("tara", 1e9) + 0.6, 0.3), { refDist: 11, minPx: 48 });
  }
  return { W, frame };
}
