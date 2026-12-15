// s03 "Row one" (frames 0-8): full pace. The queue holds 3, size 1 (frame 1); 3 comes off the bench and flies up to its
// lantern (2), is written into row 1 (3); 9 and 20 drop onto the bench (4); row 1 done (5); size 2 (6). The trace's
// predict on frame 6 (next-in-queue, answer n1 = 9), held 2.5 s; then 9 comes off (7) and is written (8).
import { setup, member, ruleHtml, predictHtml, dock, mono, moodOf, camRig, fposAt, win, clamp, talk } from "./tk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara");
  const rule = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 6), ansV = D.layout.find((n) => n.id === q.answer).v, Q6 = D.frames[6].parts.queue;
  const cam = camRig([
    { t: 0, pos: [-1.6, 4.0, 16.6], look: [-1.6, 2.5, 0.6] },
    { t: 0.2, pos: [-1.9, 3.8, 15.6], look: [-1.9, 2.6, 0.6], d: 4.0 },
    { t: c("f6", 10) - 0.3, pos: [-1.5, 3.9, 16.0], look: [-1.5, 2.55, 0.6], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.38);
    fo.set(t, {});
    const keys = [[0, 0]]; for (let k = 1; k <= 8; k++) keys.push([c("f" + k), k]);
    const fp = fposAt(t, keys);
    const F = R.set(t, fp);
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.3, c("p6") - 0.2, 0.3), { ay: 0 });
    const ans = t >= c("ans") - 0.05, hold = clamp((t - c("p6") - 0.8) / 2.4);
    pred.set(predictHtml(P, `Queue ${mono(Q6.join(", "), P.ink, 54)}. Who leaves first?`, `${mono(String(ansV), P.foundInk, 60)} &nbsp;<span style="font-size:40px;color:${P.ink2}">at the front</span>`, ans, hold), 960, 130, win(t, c("p6") - 0.2, 1e9, 0.3), { ay: 0 });
    tara.set({ x: -7.4, z: 1.2, face: 1, nameOp: 0, hop: talk(t, c("f7"), c("f7") + 0.6) });
  }
  return { W, frame };
}
