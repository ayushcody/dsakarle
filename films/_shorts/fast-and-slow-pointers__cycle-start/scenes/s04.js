// s04 "Phase two" (frames 13-15): reset (13): slow jumps back to the head, 4; fast stays on 23. walk (14): both take one
// step: slow 8, fast 42. The trace's predict on frame 14 (where-they-meet): "Where do they meet?", held through the
// pause; the answer (15): slow steps to 15 as fast runs 42's link round the U, and both land on 15 together (found).
import { setup, rig, keysFor, fposAt, frameAt, ruleCard, valuesCard, predictCard, mono, num, tag, hud, pin, text, camRig, X, E, ramp, win, TOPY } from "./fs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vals = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const met = tag(W, "met here", { font: "hand", size: 76, weight: 700, color: P.coralInk });
  const q = D.predicts.find((p) => p.frame === 14), F14 = D.frames[14];
  const at = D.values[D.ids.indexOf(q.answer)];
  const body = `${mono("slow", P.teal)} on ${mono(num(F14.vars.slow))}, ${mono("fast", P.indigo)} on ${mono(num(F14.vars.fast))}. Where do they meet?`;
  const answer = `both land on ${mono(num(at), P.foundInk)}`;
  const cam = camRig([
    { t: 0, pos: [X(4) - 1.4, 7.2, 15.6], look: [X(4) - 1.6, 0.0, -1.6] },
    { t: c("f13", 1) - 0.1, pos: [0.0, 10.0, 19.4], look: [0.0, -1.6, -2.8], d: 3.0 },
    { t: c("p14", 9) - 0.3, pos: [0.4, 10.6, 18.8], look: [0.4, -1.6, -3.0], d: 3.0 },
  ]);
  const K = keysFor(c, 12, 13, 15, 2.2);
  const KS = K.map(([t0, f, d]) => [f === 15 ? c("f15") + 1.3 : t0, f, f === 15 ? 0.8 : f === 13 ? 1.1 : d]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.5, storm: 0.05, haze: 0.3, glow: 0.4 });
    const fp = fposAt(t, K, 0.8), fs = fposAt(t, KS, 0.8);
    // Tara's pill is hidden while she jumps back to the head: the camera is still panning, so it would be cut at the left edge
    r.set(t, fp, { fposSlow: fs, taraName: 1 - win(t, c("f13") - 0.1, c("f13") + 2.4, 0.3) });
    const f = frameAt(fp), ans = t >= c("a15");
    pin(W, met, [X(D.meet), TOPY + 2.3, 0.2], win(t, 0, c("f14"), 0.3), { refDist: 14, minPx: 64 });
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.1, c("p14") - 0.7, 0.3) + win(t, c("a15") + 2.8, 1e9, 0.3), { ax: -50 });
    text(vals, valuesCard(P, f, { fs: frameAt(fs), same: f.found.length > 0 }));
    hud(vals, 1880, 60, win(t, 0, 1e9, 0.3), { ax: -100 });
    text(pred, predictCard(P, q, ans, body, answer));
    hud(pred, 960, 128, win(t, c("p14") - 0.2, c("a15") + 2.4, 0.35), { ax: -50, scale: 0.97 + 0.03 * ramp(t, c("p14") - 0.2, 0.4, E.outBack) });
  }
  return { W, frame };
}
