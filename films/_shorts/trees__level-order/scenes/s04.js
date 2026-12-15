// s04 "Faster" (frames 9-19): fast-forwarded with a step counter (in the size card). 20 comes off (9), is written (10);
// 15 and 7 drop onto the bench (11); row 2 done (12); size 2 again (13); 15 off and written (14, 15); 7 off and
// written (16, 17); row 3 done (18); the queue is empty (19).
import { setup, member, ruleHtml, dock, moodOf, camRig, fposAt, frameAt, win, mono, N } from "./tk.js";
import { run } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara");
  const rule = dock(W);
  const cam = camRig([
    { t: 0, pos: [-1.5, 4.0, 16.6], look: [-1.5, 2.55, 0.6] },
    { t: 0.3, pos: [-0.9, 3.9, 16.2], look: [-1.0, 2.55, 0.6], d: c("f19", 12) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.48);
    fo.set(t, {});
    const keys = [[0, 8]]; for (let k = 9; k <= 19; k++) keys.push([c("f" + k), k]);
    const fp = fposAt(t, keys, 0.4), i = frameAt(fp).i;
    const F = R.set(t, fp, { step: t >= c("faster") ? `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(i), P.ink, 40)} of ${mono(String(N - 1), P.ink, 40)}` : "" });
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    tara.set({ x: -7.4, z: 1.2, face: 1, nameOp: 0 });
  }
  return { W, frame };
}
