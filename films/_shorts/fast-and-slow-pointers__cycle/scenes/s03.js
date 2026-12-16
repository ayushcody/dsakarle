// s03 "Lap by lap" (frames 1-6): lap one at full pace: check (1), move (2: slow to 2, fast to 0, each on its own words),
// meet (3: different nodes). Lap two: check (4), the trace's predict on frame 4 (where-fast-lands): fast on 0 takes two
// steps into the fog; held through the pause; the answer (5): fast runs to -4, round the hidden return in the fog and
// comes out on 2, behind slow, while slow steps to 0; meet (6): still different nodes.
import { setup, rig, X, N, keysFor, fposAt, frameAt, ruleCard, valuesCard, predictCard, mono, num, tag, hud, text, camRig, E, ramp, win, clamp } from "./fs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { fog: true });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vals = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 4), F4 = D.frames[4];
  const lands = D.values[D.ids.indexOf(q.answer)];
  const body = `${mono("fast", P.indigo)} on ${mono(num(F4.vars.fast))} takes two steps. Lands on?`;
  const answer = `${mono("fast", P.indigo)} lands on ${mono(num(lands), P.foundInk)}, behind ${mono("slow", P.teal)}`;
  const cam = camRig([
    { t: 0, pos: [-0.9, 7.8, 18.4], look: [-0.5, -0.9, -1.6] },
    { t: 0.2, pos: [-2.4, 5.6, 14.2], look: [-1.8, 0.4, -0.8], d: 3.0 },
    { t: c("f4", 10) - 0.6, pos: [2.2, 9.6, 17.2], look: [1.6, -0.6, -3.4], d: 3.0 },
    { t: c("f6", 22) - 0.4, pos: [0.6, 7.2, 16.6], look: [0.6, -0.4, -1.8], d: 2.6 },
  ]);
  const K = keysFor(c, 0, 1, 6, 2.6);
  const KS = K.map(([t0, f, d]) => [f === 2 ? c("s2") : t0, f, f === 5 ? 0.7 : d]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3, storm: 0.16, haze: 0.6, glow: 0.75 });
    const fp = fposAt(t, K, 0.8);
    // slow's own steps land on its own words: frame 2 on "Slow steps to two", frame 5 as fast sets off (one quick hop)
    const fs = fposAt(t, KS, 0.7);
    r.set(t, fp, { fposSlow: fs, back: { fade: 0 } });
    const f = frameAt(fp);
    const ans = t >= c("a5");
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f1") - 0.2, c("p4") - 0.7, 0.3) + win(t, c("a5") + 2.8, 1e9, 0.3), { ax: -50 });
    text(vals, valuesCard(P, frameAt(fp), { fs: frameAt(fs) }));
    hud(vals, 1880, 60, win(t, 0.2, 1e9, 0.3), { ax: -100 });
    text(pred, predictCard(P, q, ans, body, answer));
    hud(pred, 960, 128, win(t, c("p4") - 0.2, c("a5") + 2.4, 0.35), { ax: -50, scale: 0.97 + 0.03 * ramp(t, c("p4") - 0.2, 0.4, E.outBack) });
    void N; void X; void clamp;
  }
  return { W, frame };
}
