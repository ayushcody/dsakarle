// s04 "Caught" (frames 7-9): lap three, fast-forwarded with the step counter: check (7); move (8): slow to -4 on its words,
// fast 2 -> 0 -> -4; meet (9): the same node, -4 found-green (the trace's mark).
import { setup, rig, keysFor, fposAt, frameAt, ruleCard, valuesCard, stepCard, tag, hud, text, camRig, X, E, ramp, win, clamp } from "./fs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { fog: true });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vals = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.6, 7.2, 16.6], look: [0.6, -0.4, -1.8] },
    { t: 0.3, pos: [2.4, 6.0, 14.6], look: [2.2, 0.2, -1.0], d: c("f9", 6) },
    { t: c("f9", 6) + 0.2, pos: [X(3) - 0.6, 4.8, 11.6], look: [X(3) - 0.8, 0.8, -0.4], d: 2.6 },
  ]);
  const K = keysFor(c, 6, 7, 9);
  const KS = K.map(([t0, f, d]) => [f === 8 ? c("s8") : t0, f, d]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3, storm: 0.14, haze: 0.6, glow: 0.75 });
    const fp = fposAt(t, K, 0.7);
    const fs = fposAt(t, KS, 0.6);
    r.set(t, fp, { fposSlow: fs, back: { fade: 0 } });
    const f = frameAt(fp), same = f.slow === f.fast;
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.1, 1e9, 0.3), { ax: -50 });
    text(vals, valuesCard(P, frameAt(fp), { fs: frameAt(fs), same }));
    hud(vals, 1880, 250, win(t, 0, 1e9, 0.3), { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - c("f9")) / 0.45)) });
    text(step, stepCard(P, f.i, D.frames.length - 1));
    hud(step, 960, 1010, win(t, 0.2, 1e9, 0.3), { ax: -50, ay: -100 });
    void E;
  }
  return { W, frame };
}
