// s03 "Phase one" (frames 1-12): lap one at full pace: check (1), move (2: slow to 8 on its words, fast to 15), meet (3:
// not the same node). Then fast-forward with the step counter: 15 and 23 (4-6), 16 and 15 (7-9: fast round the U from
// 42), both on 23 (10-12): they met inside the loop (the trace marks it), "met here".
import { setup, rig, keysFor, fposAt, frameAt, ruleCard, valuesCard, stepCard, tag, hud, pin, text, camRig, X, E, ramp, win, clamp, TOPY } from "./fs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vals = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const met = tag(W, "met here", { font: "hand", size: 76, weight: 700, color: P.coralInk });
  const cam = camRig([
    { t: 0, pos: [-1.4, 10.2, 21.4], look: [-1.3, -1.9, -2.6] },
    { t: 0.2, pos: [X(1), 6.4, 15.2], look: [X(1), 0.0, -1.2], d: 3.0 },
    { t: c("f4", 8) - 0.4, pos: [0.6, 10.2, 19.6], look: [0.6, -1.6, -2.8], d: 3.0 },
    { t: c("f12", 16) - 0.2, pos: [X(4) - 1.4, 7.2, 15.6], look: [X(4) - 1.6, 0.0, -1.6], d: 2.6 },
  ]);
  const K = keysFor(c, 0, 1, 12, 1.8);
  const KS = K.map(([t0, f, d]) => [f === 2 ? c("s2") : f === 8 ? c("f8") + 0.4 : t0, f, f === 8 ? 0.6 : d]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.5, storm: 0.05, haze: 0.3, glow: 0.4 });
    const fp = fposAt(t, K, t < c("f4") ? 0.8 : 0.5), fs = fposAt(t, KS, t < c("f4") ? 0.7 : 0.5);
    r.set(t, fp, { fposSlow: fs });
    const f = frameAt(fp);
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f1") - 0.2, 1e9, 0.3), { ax: -50 });
    text(vals, valuesCard(P, f, { fs: frameAt(fs), same: f.found.length > 0 }));
    hud(vals, 1880, 250, win(t, 0.2, 1e9, 0.3), { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - c("f12")) / 0.45)) });
    text(step, stepCard(P, f.i, D.frames.length - 1));
    hud(step, 960, 1010, win(t, c("f4") - 0.2, 1e9, 0.3), { ax: -50, ay: -100 });
    pin(W, met, [X(D.meet), TOPY + 2.3, 0.2], win(t, c("f12") + 0.2, 1e9, 0.3), { refDist: 14, minPx: 64 });
    void E;
  }
  return { W, frame };
}
