// s04 "Left or right?" (frames 3-4): compare 6 with 3 (3); the trace's predict on frame 3 ("6 > 3. Go left or right?"),
// held 2.5 s; the answer "Go right" with the trace's why; 1 greys out and Arjun walks to 6, 3 still possible (4).
import { setup, member, ruleHtml, predictHtml, dock, mono, moodOf, camRig, fposAt, win, clamp } from "./bk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), tara = member(W, "Tara"), rule = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 3);
  const cam = camRig([
    { t: 0, pos: [2.6, 16.2, 13.4], look: [2.6, 0, -1.9] },
    { t: 0.3, pos: [2.4, 15.8, 13.2], look: [2.4, 0, -1.8], d: c("p3", 3) },
    { t: c("f4", 12), pos: [2.6, 16.0, 13.4], look: [2.6, 0, -1.8], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.56), pool: 0.8 });
    const F = X.set(t, fposAt(t, [[0, 2], [c("f3"), 3], [c("f4"), 4]], 0.7));
    const tp = c("p3"), ans = t >= c("ans") - 0.05, hold = clamp((t - tp - 0.6) / 2.4);
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, tp - 0.2, 0.3), { ay: 0 });
    pred.set(predictHtml(P, q.prompt.replace(/(\d+)/g, (m) => mono(m, P.ink, 54)), `${mono(q.answer, P.foundInk, 56)}`, ans, hold), 960, 130, win(t, tp - 0.2, 1e9, 0.3), { ay: 0 });
    tara.set({ fade: 0, nameOp: 0 });
  }
  return { W, frame };
}
