// s04 "An empty spot" (frames 6-7): 7 > 6, go right, but 6 has no right child: Arjun steps onto the empty spot (6). The
// trace's predict on frame 6 (which node will 7 hang under?), held 2.5 s; the answer (the trace's node, 6) and 7 drops
// into place as 6's right child, the one new link glowing coral (7).
import { setup, ruleHtml, predictHtml, dock, mono, moodOf, camRig, fposAt, win, clamp, BY } from "./bk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), rule = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 6), ans = BY[q.answer].v;
  const [ax, az] = X.R.spot(q.answer);
  const cam = camRig([
    { t: 0, pos: [2.0, 15.6, 12.6], look: [2.0, 0, -2.0] },
    { t: 0.3, pos: [ax + 2.0, 19.5, az + 8.4], look: [ax + 1.4, 0, az - 2.4], d: c("p6", 3) },
    { t: c("f7", 12), pos: [ax + 2.4, 19.7, az + 8.6], look: [ax + 1.6, 0, az - 2.4], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.56), pool: 0.8 });
    const F = X.set(t, fposAt(t, [[0, 5], [c("f6"), 6], [c("f7"), 7]], 0.8));
    const tp = c("p6"), done = t >= c("ans") - 0.05, hold = clamp((t - tp - 0.6) / 2.4);
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, tp - 0.2, 0.3), { ay: 0 });
    pred.set(predictHtml(P, `${mono(String(D.frames[6].vars.val), P.ink, 54)} &gt; ${mono(String(D.frames[6].vars.parent), P.ink, 54)}, no right child. Which node will ${mono(String(D.frames[6].vars.val), P.ink, 54)} hang under?`,
      `${mono(String(ans), P.foundInk, 60)} &nbsp;<span style="font-size:40px;color:${P.ink2}">the last node curr stood on</span>`, done, hold), 960, 130, win(t, tp - 0.2, 1e9, 0.3), { ay: 0 });
  }
  return { W, frame };
}
