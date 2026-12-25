// s05 "Five keepers" (frames 13-23), the SIGNATURE: the same moves fast-forwarded to the end (3 written on 17, 4 on 22),
// then done (23): the camera glides low along the tray from the left end while the keepers 0 1 2 3 4 (the trace's
// found marks) rise one after another in a found-green wave under the green frame ('5 unique', the trace's note) and
// the tail sinks grey. 'return 5' (the trace's result). Time and space from the lesson template's note on the
// same-direction shape. Arjun's line (s05b).
import { camRig } from "./lib.js";
import { setup, rig, fposAt, varsCard, line1, mono, F, LAST, X, SIDE, E, ramp, win, clamp, tag, hud, text } from "./tp.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const K = [[0, 12], ...[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map((n) => [c("f" + n), n])];
  const tD = c("f23", 6);
  const keep = D.frames[LAST].cells.slice(0, D.result);
  const cam = camRig([
    { t: 0, pos: [-0.6, 3.2, 13.8], look: [-0.6, 1.6, 0] },
    { t: 0.2, pos: [0.6, 3.4, 14.2], look: [0.6, 1.5, 0], d: Math.max(2.5, tD - 0.4) },
    { t: tD, pos: [-8.2, 1.6, 6.2], look: [-1.4, 1.1, 0], d: 5.0, e: E.inOut },
    { t: c("time", 12) + 0.6, pos: [-1.0, 3.6, 13.6], look: [-1.0, 1.4, 0], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, tD, 1.5);
    world(t, { sun: 0.12 + 0.15 * glow, bloom: 0.32 + 0.06 * glow });
    const fp = fposAt(t, K, 0.45);
    const th = c("arjun"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    const done = t >= tD;
    r.set(t, fp, {
      wave: (i) => (i < D.result ? ramp(t, tD + 0.5 + 0.35 * i, 0.6, E.outBack) : 0),
      frameGreen: ramp(t, tD + 0.5, 1.0), noteOp: ramp(t, tD + 2.2, 0.5), noteDy: -0.35,
      markers: 1 - ramp(t, tD, 0.5), nameOp: 1 - ramp(t, tD, 0.5),
      arjunAt: done ? { x: X(LAST > 0 ? 9 : 9) + SIDE * 0.9, face: -1, hop, nameOp: 0 } : undefined,
    });
    const k = Math.min(LAST, Math.round(fp)), f = F[k];
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(LAST))}`, { size: 52 }));
    hud(step, 960, 955, win(t, 0.1, tD - 0.2, 0.3), { ax: -50, ay: -50 });
    text(res, line1(P, `return ${mono(D.result, P.foundInk)} <span style="color:${P.ink3};margin:0 12px">·</span> ${mono(keep.join(" "), P.foundInk)}`, { size: 72, weight: 700, edge: P.found, bw: 3 }));
    hud(res, 960, 955, win(t, tD + 0.2, 1e9, 0.4), { ax: -50, ay: -50, scale: 0.92 + 0.08 * ramp(t, tD + 0.2, 0.5, E.outBack) });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 56 }));
    hud(cost, 960, 110, win(t, c("time") - 0.1, 1e9, 0.4), { ax: -50 });
    text(vars, varsCard(P, f, { edge: done ? P.found : P.rule, green: done }));
    hud(vars, 1860, 150, 1, { ax: -100 });
    void clamp;
  }
  return { W, frame };
}
