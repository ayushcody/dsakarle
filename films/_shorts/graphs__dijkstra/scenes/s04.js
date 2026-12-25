// s04 "The detour" (frames 7-10): pick 2 at cost 1 (7); settle it (8). The trace's predict on frame 8 (tag improves):
// the road 2-1 glows coral and node 1 is ringed while "Road 2-1: is 1 + 2 cheaper than 4?" is held 2.5 s; the answer,
// the trace's own "Yes, it is cheaper": 1 + 2 = 3 beats 4 (9), node 1's badge drops 4 -> 3, amber (10).
import { setup, camRig, win, dock, ruleHtml, predictHtml, clamp, mono, D } from "./gk.js";
import { pic, frameAt } from "./dj.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 31 });
  const X = pic(W), rule = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 8), nx = D.frames[9].vars, du = D.frames[8].dist[nx.u], dv = D.frames[8].dist[nx.v];
  const w = D.edges.find((e) => (e.a === nx.u && e.b === nx.v) || (e.a === nx.v && e.b === nx.u)), key = `${w.a}-${w.b}`;
  const K = [[0, 6], [c("f7"), 7], [c("f8"), 8], [c("f9"), 9], [c("f10"), 10]];
  const cam = camRig([{ t: 0, pos: [-0.6, 11.2, 15.2], look: [-0.6, 0, -0.5] }, { t: 0.3, pos: [-1.6, 10.2, 13.6], look: [-1.6, 0, -0.4], d: Math.max(3, c("p8", 6)) },
    { t: c("f10", 10), pos: [-1.2, 10.6, 14.4], look: [-1.2, 0, -0.4], d: 2.6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const { k } = frameAt(t, K);
    const tp = c("p8"), pk = win(t, tp - 0.3, c("f9") + 0.2, 0.3), ans = t >= c("ans") - 0.05, hold = clamp((t - tp - 0.4) / 2.4);
    X.set(t, k, { rowOp: 1,
      edge: (e) => { if (k === 8 && pk > 0.01) e[key] = { color: P.coral, glow: 0.45 * pk }; },
      node: (n) => { if (pk > 0.01 && k === 8) n[nx.v] = { ...(n[nx.v] || {}), halo: pk, haloColor: P.coral }; } });
    rule.set(ruleHtml(P, D.frames[k].at), 960, 120, win(t, 0.2, tp - 0.3, 0.3), { ay: 0 });
    pred.set(predictHtml(P, `Road ${mono(`${nx.u}-${nx.v}`, P.coralInk, 54)}: is ${mono(`${du} + ${w.w}`, P.ink, 54)} cheaper than ${mono(String(dv), P.ink, 54)}?`, `${q.answer}: ${mono(`${du} + ${w.w} = ${D.frames[10].dist[nx.v]}`, P.foundInk, 56)} beats ${mono(String(dv), P.ink, 56)}`, ans, hold), 960, 120, win(t, tp - 0.3, 1e9, 0.3), { ay: 0 });
  }
  return { W, frame };
}
