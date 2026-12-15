// s04 "Does four join?" (frames 7-10): take 1 (7); road 1 -> 3 goes (8); 3 joins (9). The trace's predict on frame 9
// (tag joins-queue): the road 1 -> 4 glows coral and node 4 is ringed while the question is held 2.5 s; the answer, the
// trace's own "No, it still waits": one lock falls, one stays (10).
import { setup, camRig, win, dock, ruleHtml, predictHtml, clamp, mono, D } from "./gk.js";
import { pic, frameAt } from "./tp.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 21 });
  const X = pic(W), rule = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 9), nx = D.frames[10].vars, deg = +String(D.frames[9].badges[nx.v]).replace(/\D+/g, "");
  const K = [[0, 6], [c("f7"), 7], [c("f8"), 8], [c("f9"), 9], [c("f10"), 10]];
  const cam = camRig([{ t: 0, pos: [0.2, 11.2, 15.4], look: [0.2, 0, -0.5] }, { t: 0.3, pos: [1.4, 10.6, 14.6], look: [1.4, 0, -0.4], d: Math.max(3, c("p9", 6)) },
    { t: c("f10", 10), pos: [1.2, 10.8, 15.0], look: [1.2, 0, -0.4], d: 2.6 }]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const { k, since } = frameAt(t, K);
    const tp = c("p9"), pk = win(t, tp - 0.3, c("f10") + 0.8, 0.3), ans = t >= c("ans") - 0.05, hold = clamp((t - tp - 0.4) / 2.4);
    X.set(t, k, since, { rowsOp: 1,
      edge: (e) => { if (k === 9 && pk > 0.01) e[`${nx.u}-${nx.v}`] = { color: P.coral, glow: 0.45 * pk }; },
      node: (n) => { if (pk > 0.01 && k >= 9) n[nx.v] = { ...(n[nx.v] || {}), halo: pk, haloColor: P.coral }; } });
    rule.set(ruleHtml(P, D.frames[k].at), 960, 120, win(t, 0.2, tp - 0.3, 0.3), { ay: 0 });
    pred.set(predictHtml(P, `Road ${mono(`${nx.u}→${nx.v}`, P.coralInk, 54)} goes. ${mono(String(nx.v), P.ink, 54)} has ${deg} locks. Join now?`, q.answer, ans, hold), 960, 120, win(t, tp - 0.3, 1e9, 0.3), { ay: 0 });
  }
  return { W, frame };
}
