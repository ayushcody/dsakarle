// s05 "Four stretches" (frames 18-19), the SIGNATURE: store 5 (18), done, count 4 (19). The camera swings down to road
// level along the row and the four stretches (code/examples.json: 0..2, 2..4, 5..5, 1..5) rise one after another as
// stacked found-green arches over the slabs, each with its range; "count 4" (the trace's result) at the bottom.
// Cost from the lesson's own example for this tracer (Subarray Sum Equals K): O(n) on average, O(n).
import { camRig, frame as winFrame, pill } from "./lib.js";
import { setup, rig, track, hudRun, RUN, X, tag, hud, text, pin, line1, mono, E, ramp, win } from "./ss.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const cost = tag(W, "", { size: 40 }), count = tag(W, "", { size: 40 });
  const arches = D.stretches.map(() => winFrame(W, { color: P.found }));
  const tags = D.stretches.map(([a, b]) => pill(W, mono(`${a}..${b}`), { size: 44, weight: 700, color: P.foundInk, style: `border:3px solid ${P.found};padding:0 12px` }));
  const tr = track([[0, 17], [c("f18"), 18], [c("f19"), 19]]);
  const ov = c("over", 6), aT = (k) => ov - 1.2 + k * 0.9;
  const cam = camRig([
    { t: 0, pos: [X + 0.6, 7.4, 12.4], look: [X + 0.6, 0, 0.9] },
    { t: 0.2, ...RUN, d: 2.4 },
    { t: c("f19") + 0.2, pos: [X - 1.2, 3.2, 12.0], look: [X + 0.4, 1.2, 0], d: 3.6, e: E.inOut },
    { t: c("arjun", ov + 9) - 0.4, ...RUN, d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, ov, 2);
    W.mood({ sun: 0.35 + 0.2 * glow, aperture: 0.0011, bloom: 0.4 + 0.05 * glow }); world(t, { glow: 0.2 * glow });
    const s = tr(t), sig = win(t, aT(0) - 0.3, c("arjun", 1e9) - 0.6, 0.4);
    r.set(t, s, { arjunHop: speakHop(t, c("arjun")), lit: sig > 0.01 ? [] : undefined, win: sig > 0.01 ? { fade: 0 } : undefined,
      numRole: sig > 0.01 ? (i) => (D.stretches.some(([a, b], k) => t >= aT(k) && i >= a && i <= b) ? "found" : null) : undefined,
      names: 1 - sig, idxOp: 1, noPtr: sig > 0.01, taraFade: 1 - sig, labelOp: 1 - sig });
    D.stretches.forEach(([a, b], k) => {
      const up = ramp(t, aT(k), 0.6, E.outBack), y = 0.75 + k * 0.62, H = 0.46;
      arches[k].set({ x0: r.rw.numX(a) - 0.52, x1: r.rw.numX(b) + 0.52, z: -0.1, y: y * up, h: H, d: 0.5, fade: sig * Math.min(1, up * 1.5), glass: 0.16 });
      pin(W, tags[k], [(r.rw.numX(a) + r.rw.numX(b)) / 2, y * up + H / 2, 0.2], sig * ramp(t, aT(k) + 0.2, 0.4), { refDist: 12 });
    });
    h(t, s.f, { ruleOp: win(t, 0, c("cost") - 0.4, 0.3), botOp: win(t, 0, aT(0) - 0.4, 0.3), mapOp: 1 - sig });
    text(cost, line1(P, `<span style="color:${P.ink3}">time</span> ${mono(D.time, P.coralInk)} <span style="color:${P.ink3}">·</span> <span style="color:${P.ink3}">space</span> ${mono(D.space, P.coralInk)}`, { size: 48 }));
    hud(cost, 860, 118, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50 });
    text(count, line1(P, `${mono("count =", P.ink3)} ${mono(D.result, P.foundInk)} <span style="color:${P.ink3}">stretches sum to</span> ${mono(D.k)}`, { size: 56, edge: P.found }));
    hud(count, 860, 1010, win(t, aT(0) - 0.2, 1e9, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
