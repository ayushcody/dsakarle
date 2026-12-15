// s03 "Down the garden" (frames 0-5): full pace. The new node rides beside Arjun (curr); compare 7 with 8 (1); go left:
// 10 and 14 grey, Tara (parent) onto 8, Arjun onto 3 (2); compare with 3 (3); go right: 1 greys, Tara onto 3, Arjun onto
// 6 (4); compare with 6 (5).
import { setup, ruleHtml, dock, moodOf, camRig, fposAt, win } from "./bk.js";
import { run } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), rule = dock(W);
  const cam = camRig([
    { t: 0, pos: [0.6, 16.4, 12.6], look: [0.6, 0, -2.4] },
    { t: 0.3, pos: [2.0, 15.6, 12.6], look: [2.0, 0, -2.0], d: c("f5", 12) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.52), pool: 0.8 });
    const keys = [[0, 0]]; for (let k = 1; k <= 5; k++) keys.push([c("f" + k), k]);
    const F = X.set(t, fposAt(t, keys, 0.7));
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.3, 1e9, 0.3), { ay: 0 });
  }
  return { W, frame };
}
