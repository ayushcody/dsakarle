// s04 "Fast runs out" (frames 3-5): check (3); move (4): slow to 3, fast to 5, the last node. The trace's predict on
// frame 4 (keep-going): fast is on 5, another lap? (Yes, another lap / No, stop), held through the pause; the answer
// (frame 5, check): 5's next is null, so the loop stops: the arrow to null and the null box flash coral.
import { setup, rig, N, keysFor, fposAt, frameAt, ruleCard, valuesCard, predictCard, mono, num, tag, hud, text, camRig, X, NULLX, E, ramp, win, clamp } from "./fs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vals = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 4), F4 = D.frames[4];
  const body = `${mono("fast", P.indigo)} is on ${mono(num(F4.vars.fast))}. Another lap?`;
  const cam = camRig([
    { t: 0, pos: [X(1) + 0.8, 5.8, 15.0], look: [X(1) + 0.8, 0.2, -0.8] },
    { t: 0.2, pos: [X(3) - 0.4, 6.0, 15.6], look: [X(3) - 0.4, 0.1, -0.8], d: c("f4", 5) },
    { t: c("p4", 8) - 0.4, pos: [X(3) + 1.0, 6.4, 16.4], look: [X(3) + 1.0, -0.1, -0.8], d: 2.6 },
  ]);
  const K = keysFor(c, 2, 3, 5);
  const KS = K.map(([t0, f, d]) => [f === 4 ? c("s4") : t0, f, d]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.55, storm: 0.05, haze: 0.3, glow: 0.35 });
    const fp = fposAt(t, K, 0.8), fs = fposAt(t, KS, 0.7);
    const stop = win(t, c("f5"), 1e9, 0.3), pulse = 0.5 + 0.5 * Math.sin(clamp(t - c("f5")) * Math.PI * 4);
    r.set(t, fp, { fposSlow: fs, arrowColor: (i) => (i === N - 1 && stop > 0.5 ? P.coral : P.ink2), arrowGlow: (i) => (i === N - 1 ? 0.12 + 0.4 * stop * pulse : 0.12),
      nullColor: stop > 0.5 ? P.coralInk : P.ink2 });
    const f = frameAt(fp), ans = t >= c("f5");
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f3") - 0.2, c("p4") - 0.7, 0.3) + win(t, c("f5") + 2.8, 1e9, 0.3), { ax: -50 });
    text(vals, valuesCard(P, f, { fs: frameAt(fs) }));
    hud(vals, 1880, 250, win(t, 0, 1e9, 0.3), { ax: -100 });
    text(pred, predictCard(P, q, ans, body));
    hud(pred, 960, 128, win(t, c("p4") - 0.2, c("f5") + 2.4, 0.35), { ax: -50, scale: 0.97 + 0.03 * ramp(t, c("p4") - 0.2, 0.4, E.outBack) });
    void NULLX;
  }
  return { W, frame };
}
