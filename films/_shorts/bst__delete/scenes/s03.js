// s03 "Find three" (frames 0-3): full pace. Arjun (curr) at the root 8 (0); 3 is smaller (1); Tara (parent) onto 8,
// Arjun left onto 3, 10 14 13 grey (2); 3 holds the key: found-green, the node to delete (3).
import { setup, ruleHtml, dock, moodOf, camRig, fposAt, win } from "./bk.js";
import { run } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), rule = dock(W);
  const cam = camRig([
    { t: 0, pos: [2.6, 16.6, 13.6], look: [2.6, 0, -2.2] },
    { t: 0.3, pos: [1.8, 16.0, 13.2], look: [1.8, 0, -2.2], d: c("f3", 10) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.52), pool: 0.8 });
    const F = X.set(t, fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3]], 0.7));
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.3, 1e9, 0.3), { ay: 0 });
  }
  return { W, frame };
}
