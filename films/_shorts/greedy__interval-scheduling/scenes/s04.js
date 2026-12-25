// s04 "Your call" (frames 7-10): the trace's predict on frame 7 (1–3 starts at 1, last end 3: keep or drop?), held 2.5 s
// while its stone hangs coral over the lane; answer Drop it (frame 8: it lifts red, removed 1). Then 3–4 checked,
// start 3 ≥ 3 (9), and kept: it drops in touching 2–3, last end 4 (10).
import { setup, member, ruleHtml, counterHtml, predictHtml, dock, mono, camRig, fposAt, cueKeys, win, clamp, bump } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const tara = member(W, "Tara");
  const rule = dock(W), vars = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 7);
  const cam = camRig([
    { t: 0, ...CAM_RUN },
    { t: 0.2, pos: [-0.6, 4.8, 12.6], look: [-0.6, 1.95, -1.4], d: 3 },
    { t: c("ans") + 1.6, ...CAM_RUN, d: 3 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.4);
    const fp = fposAt(t, cueKeys(c, 7, 10, [[0, 7]]), 0.6);
    const F = R.set(t, fp, {});
    const ans = t >= c("ans") - 0.05, inPred = t < c("ans") + 2.0;
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, c("ans") + 2.0, 1e9, 0.3), { ay: 0 });
    const hold = clamp((t - c("p7") - 0.8) / 2.4);
    pred.set(predictHtml(P, `${mono("1–3", P.coralInk, 54)} starts at 1, last end 3: keep or drop?`, `${mono(q.answer, P.foundInk, 54)} &nbsp;<span style="font-size:40px;color:${P.ink2}">1 &lt; 3: overlap</span>`, ans, hold), 960, 130, inPred ? win(t, 0.1, c("ans") + 2.0, 0.3) : 0, { ay: 0 });
    vars.set(counterHtml(P, "last end", String(F.vars.last_end), { color: P.amberInk ?? P.ink, sub: `removed ${F.vars.removed}` }), 1880, 300, 1, { ax: -100, ay: 0, scale: 1 + 0.1 * bump(t, c("f8"), 0.5) });
    tara.set({ x: -5.4, z: 0.2, face: 1, nameOp: 0 });
  }
  return { W, frame };
}
