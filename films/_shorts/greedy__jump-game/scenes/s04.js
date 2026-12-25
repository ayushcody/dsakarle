// s04 "Your call" (frames 5-10): index 2 (5-6) and index 3 (7-8) change nothing; the trace's predict on frame 8 (reach
// 3, next index 4: can we stand there?), held 2.5 s; answer No, we are stuck (9: stone 4 red, 4 > 3); return false (10).
import { setup, ruleHtml, counterHtml, predictHtml, dock, mono, camRig, fposAt, cueKeys, win, clamp, bump } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const rule = dock(W), vars = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 8);
  const cam = camRig([
    { t: 0, ...CAM_RUN },
    { t: c("p8") - 1.2, pos: [2.4, 4.6, 11.0], look: [2.4, 0.9, -0.4], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.64);
    const fp = fposAt(t, cueKeys(c, 4, 10, [[0, 4]]), 0.5);
    const F = R.set(t, fp, {});
    const ans = t >= c("ans") - 0.05, inPred = t >= c("p8") - 0.3 && t < c("ans") + 2.0;
    rule.set(ruleHtml(P, F.at), 960, 130, (1 - win(t, c("p8") - 0.3, c("ans") + 2.0, 0.3)), { ay: 0 });
    const hold = clamp((t - c("p8") - 0.8) / 2.4);
    pred.set(predictHtml(P, `reach ${mono("3", P.amberInk, 54)}, next index ${mono("4", P.coralInk, 54)}: can we stand there?`, `${mono(q.answer, P.error, 50)} &nbsp;<span style="font-size:40px;color:${P.ink2}">4 &gt; 3</span>`, ans, hold), 960, 130, inPred ? 1 : 0, { ay: 0 });
    const done = F.at === "done";
    vars.set(counterHtml(P, "reach", String(F.vars.reach), { color: P.amberInk, sub: done ? `<span style="color:${P.error}">return false</span>` : `i = ${F.vars.i}` }), 1880, 300, 1, { ax: -100, ay: 0, scale: 1 + 0.1 * bump(t, c("f10"), 0.5) });
  }
  return { W, frame };
}
