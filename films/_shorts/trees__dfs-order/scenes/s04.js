// s04 "Faster" (frames 11-24): the same moves fast-forwarded, with a step counter (top right). 1's null children (11, 12),
// back to 2 (13) and to 7 (14); right to 9 (15), write (16); 9's left null (17); right to 4 (18), write (19); 4's nulls
// (20, 21); then every call returns (22-24) and the sticky notes peel off until the stack is empty.
import { setup, member, ruleHtml, stepHtml, dock, moodOf, camRig, fposAt, frameAt, win, ramp } from "./tk.js";
import { run } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara");
  const rule = dock(W), step = dock(W);
  const cam = camRig([
    { t: 0, pos: [-0.4, 3.3, 15.6], look: [-0.2, 2.3, 0] },
    { t: 0.3, pos: [0.4, 3.2, 15.0], look: [0.4, 2.3, 0], d: c("f24", 14) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.45);
    fo.set(t, {});
    const keys = [[0, 10]]; for (let k = 11; k <= 24; k++) keys.push([c("f" + k), k]);
    const fp = fposAt(t, keys, 0.4);
    const F = R.set(t, fp);
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    step.set(stepHtml(P, frameAt(fp).i), 1880, 300, win(t, c("faster") - 0.1, 1e9, 0.3), { ax: -100 });
    tara.set({ x: -6.2, z: 1.6, face: 1, nameOp: 0 });
    void ramp;
  }
  return { W, frame };
}
