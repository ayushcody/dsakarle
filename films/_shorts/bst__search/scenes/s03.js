// s03 "Left at eight" (frames 0-2): full pace. Arjun (curr) at the root 8, 9 nodes still possible (0); compare 6 with 8
// (1); go left: 10, 14 and 13 grey out, the path to 3 turns teal, Arjun walks to 3, 5 still possible (2).
import { setup, member, ruleHtml, dock, moodOf, camRig, fposAt, win } from "./bk.js";
import { run } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), tara = member(W, "Tara"), rule = dock(W);
  const cam = camRig([
    { t: 0, pos: [0.6, 17.4, 13.0], look: [0.6, 0, -2.6] },
    { t: 0.3, pos: [2.8, 16.6, 13.4], look: [2.8, 0, -2.0], d: c("f2", 10) },
    { t: c("f2", 10) + 0.2, pos: [2.6, 16.2, 13.4], look: [2.6, 0, -1.9], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.52), pool: 0.8 });
    const F = X.set(t, fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2]], 0.7));
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.3, 1e9, 0.3), { ay: 0 });
    tara.set({ x: -9.0, z: 3.6, face: 1, nameOp: 0, fade: 0 });
  }
  return { W, frame };
}
