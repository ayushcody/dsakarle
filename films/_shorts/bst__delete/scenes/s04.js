// s04 "Which successor?" (frames 4-5): the case, two children (4). The trace's predict on frame 4 (which node holds the
// in-order successor?), held 2.5 s; the answer, the trace's node 4, with its why; the path right to 6 then left to 4
// lights, 4 coral with the succ pill (5).
import { setup, ruleHtml, predictHtml, dock, mono, moodOf, camRig, fposAt, win, clamp, BY } from "./bk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), rule = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 4), ans = BY[q.answer].v, key = D.frames[4].vars.key;
  const cam = camRig([
    { t: 0, pos: [1.8, 16.0, 13.2], look: [1.8, 0, -2.2] },
    { t: 0.3, pos: [0.6, 15.0, 12.4], look: [0.6, 0, -2.0], d: c("p4", 4) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.56), pool: 0.8 });
    const F = X.set(t, fposAt(t, [[0, 3], [c("f4"), 4], [c("f5"), 5]], 0.8));
    const tp = c("p4"), done = t >= c("ans") - 0.05, hold = clamp((t - tp - 0.6) / 2.4);
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, tp - 0.2, 0.3), { ay: 0 });
    pred.set(predictHtml(P, `${mono(String(key), P.ink, 54)} has two children. Which node is its successor?`,
      `${mono(String(ans), P.foundInk, 60)} &nbsp;<span style="font-size:40px;color:${P.ink2}">right once, then left as far as you can</span>`, done, hold), 960, 130, win(t, tp - 0.2, 1e9, 0.3), { ay: 0 });
  }
  return { W, frame };
}
