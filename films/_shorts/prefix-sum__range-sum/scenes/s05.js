// s05 "Three answers" (frames 11-12), the SIGNATURE: sum(3..5) = 21 − 6 = 15 (frames 11-12). Then the camera cranes up
// until it looks straight down on the rows, and the trace's three questions replay one after another: each one's two
// prefix cells lift amber and its stretch of nums washes found-green while its answer joins the strip at the bottom
// (10 · 2 · 15, the trace's result). The cost card is the lesson template's (O(n) to build, O(1) per query; O(n)).
import { camRig } from "./lib.js";
import { setup, rig, track, hudRun, X, RUN, RUN2, CX, tag, hud, text, line1, mono, clamp, E, ramp, win } from "./rs.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const cost = tag(W, "", { size: 40 }), strip = tag(W, "", { size: 40 });
  const tr = track([[0, 10], [c("f11"), 11], [c("f12"), 12]]);
  const up = c("cost", 8), Q = D.queries, A = D.result.answers, PRE = D.result.prefix;
  const qT = (k) => up + 1.6 + k * 1.5; // the replay: one question every 1.5 s once the camera is overhead
  const cam = camRig([
    { t: 0, pos: [CX, 8.0, 12.9], look: [CX, 0, -0.9] },
    { t: 0.2, ...RUN2, d: 2.4 },
    { t: up - 1.2, pos: [X - 0.7, 12.6, 4.0], look: [X - 0.7, 0.0, 1.2], d: 3.4, e: E.inOut },
    { t: c("arjun", up + 9) - 0.4, ...RUN, d: 2.8 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, up, 2);
    W.mood({ sun: 0.35 + 0.2 * glow, aperture: 0.0009, bloom: 0.4 + 0.05 * glow }); world(t, { glow: 0.2 * glow });
    const s = tr(t);
    const k = [0, 1, 2].filter((q) => t >= qT(q)).length - 1, replay = t >= qT(0) - 0.4;
    const [l, rr] = k >= 0 ? Q[k] : [0, 0];
    const lit = (q) => win(t, qT(q), q < 2 ? qT(q + 1) - 0.1 : 1e9, 0.3);
    r.set(t, s, {
      refDist: 15, arjunHop: speakHop(t, c("arjun")), noPtr: replay, names: 1 - win(t, up - 1.2, c("arjun", 1e9) - 0.4, 0.4), cast: 1 - win(t, up - 1.0, c("arjun", 1e9) - 0.6, 0.5), labelOp: 1 - win(t, up - 1.0, c("arjun", 1e9) - 0.6, 0.5),
      ...(replay ? {
        numRole: (i) => (k >= 0 && i >= l && i <= rr ? "found" : null),
        preRole: (i) => (k >= 0 && (i === rr + 1 || i === l) ? "compare" : null),
        preLift: (i) => (k >= 0 && (i === rr + 1 || i === l) ? 0.16 * lit(k) : 0),
        win: { a: l, b: rr, fade: k >= 0 ? lit(k) : 0, color: P.found },
      } : {}),
    });
    h(t, s.f, { ruleOp: win(t, 0, up - 0.6, 0.3), cntOp: win(t, 0, up - 0.6, 0.3), botOp: win(t, 0, qT(0) - 0.5, 0.3), ansT: c("f12") });
    text(cost, line1(P, `<span style="color:${P.ink3}">time</span> ${mono(D.time, P.coralInk)} <span style="color:${P.ink3}">·</span> <span style="color:${P.ink3}">space</span> ${mono(D.space, P.coralInk)}`, { size: 46 }));
    hud(cost, 960, 118, win(t, up - 0.1, 1e9, 0.35), { ax: -50 });
    const seg = [0, 1, 2].filter((q) => t >= qT(q) - 0.05).map((q) => `<span style="opacity:${ramp(t, qT(q), 0.35).toFixed(2)}">${mono(`sum(${Q[q][0]}..${Q[q][1]}) = `, P.ink3)}${mono(`${PRE[Q[q][1] + 1]} − ${PRE[Q[q][0]]} = `, P.ink2)}${mono(A[q], P.foundInk)}</span>`);
    text(strip, line1(P, seg.join(`<br>`), { size: 46, edge: P.found }));
    hud(strip, 960, 1010, win(t, qT(0) - 0.2, 1e9, 0.3), { ax: -50, ay: -100 });
    void clamp;
  }
  return { W, frame };
}
