// s03 "Down the left" (frames 0-10): the first pass at full pace. Call dfs(7), write 7 (it lights, joins the output, a
// sticky note); left to 2, write; left to 5, write; 5's two null children (frames 6, 7); 5 finished, back to 2 (frame 8).
// The trace's predict on frame 8 (next-visit, answer n4 = 1), held 2.5 s; then right to 1 and write it (frames 9, 10).
import { setup, member, ruleHtml, predictHtml, dock, mono, moodOf, camRig, fposAt, frameAt, ramp, win, clamp, talk } from "./tk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara");
  const rule = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 8), ansN = D.layout.find((n) => n.id === q.answer), ansV = ansN.v;
  const ansWhy = `${D.layout[ansN.parent].v}'s ${ansN.side} child`;
  const cam = camRig([
    { t: 0, pos: [-0.2, 3.1, 15.8], look: [-0.4, 2.1, 0] },
    { t: 0.2, pos: [-0.9, 3.2, 14.2], look: [-0.8, 2.45, 0], d: 3.4 },
    { t: c("f6", 9) - 0.3, pos: [-0.5, 3.1, 14.6], look: [-0.3, 2.4, 0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.32);
    fo.set(t, {});
    const keys = [[0, 0]]; for (let k = 1; k <= 10; k++) keys.push([c("f" + k), k]);
    const fp = fposAt(t, keys);
    const F = R.set(t, fp);
    const inPred = t >= c("p8") - 0.2;
    rule.set(ruleHtml(P, F.at), 960, 130, inPred ? 0 : win(t, 0.3, c("p8") - 0.2, 0.3), { ay: 0 });
    const ans = t >= c("ans") - 0.05, hold = clamp((t - c("p8") - 0.8) / 2.4);
    pred.set(predictHtml(P, `Out: ${mono(D.frames[8].vars.out.join(", "), P.ink, 54)}. Next lantern?`, `${mono(String(ansV), P.foundInk, 60)} &nbsp;<span style="font-size:40px;color:${P.ink2}">${ansWhy}</span>`, ans, hold),
      960, 130, win(t, c("p8") - 0.2, 1e9, 0.3), { ay: 0 });
    tara.set({ x: -6.2, z: 1.6, face: 1, nameOp: 0, hop: talk(t, c("f10"), c("f10") + 0.8) });
    void frameAt; void ans;
  }
  return { W, frame };
}
