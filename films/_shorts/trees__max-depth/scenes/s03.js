// s03 "Down to nine" (frames 0-4): full pace. depth(3) starts (0); 3 asks its left side, curr hops to 9 (1); 9's left
// null stub lights "null: 0" (2), then its right (3); 9 answers "depth 1" (4). Call stack notes and the sides card.
import { setup, member, ruleHtml, dock, moodOf, camRig, fposAt, win } from "./tk.js";
import { run } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara");
  const rule = dock(W);
  const cam = camRig([
    { t: 0, pos: [-0.2, 3.3, 15.4], look: [-0.4, 2.5, 0] },
    { t: 0.2, pos: [0.1, 3.0, 15.0], look: [0.1, 2.4, 0], d: c("f4", 8) },
    { t: c("f4", 8) - 0.2, pos: [-0.2, 3.2, 15.0], look: [-0.2, 2.4, 0], d: 2.2 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.35);
    fo.set(t, {});
    const keys = [[0, 0]]; for (let k = 1; k <= 4; k++) keys.push([c("f" + k), k]);
    const F = R.set(t, fposAt(t, keys));
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.3, 1e9, 0.3), { ay: 0 });
    tara.set({ x: -6.2, z: 1.6, face: 1, nameOp: 0 });
  }
  return { W, frame };
}
