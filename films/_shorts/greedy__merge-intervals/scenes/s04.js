// s04 "Your call" (frames 5-10): the trace's predict on frame 5 (8–10 starts at 8, last end 6: merge or new?), held
// 2.5 s; answer Start a new one (6: it drops in alone). 15–18 starts after 10: new (7-8); 17–20 starts before 18: the
// block stretches to 15–20 (9-10).
import { setup, member, ruleHtml, counterHtml, predictHtml, dock, mono, camRig, fposAt, cueKeys, win, clamp, bump } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const tara = member(W, "Tara");
  const rule = dock(W), vars = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 5);
  const cam = camRig([
    { t: 0, ...CAM_RUN },
    { t: 0.2, pos: [-0.8, 5.6, 15.2], look: [-0.8, 1.6, -1.0], d: 3 },
    { t: c("ans") + 2.2, ...CAM_RUN, d: 3 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.82);
    const fp = fposAt(t, cueKeys(c, 5, 10, [[0, 5]]), 0.6);
    const F = R.set(t, fp, {});
    const ans = t >= c("ans") - 0.05, inPred = t < c("ans") + 2.0;
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, c("ans") + 2.0, 1e9, 0.3), { ay: 0 });
    const hold = clamp((t - c("p5") - 0.8) / 2.4);
    pred.set(predictHtml(P, `${mono("8–10", P.coralInk, 54)} starts at 8, last end 6: merge or new?`, `${mono(q.answer, P.foundInk, 54)} &nbsp;<span style="font-size:40px;color:${P.ink2}">8 &gt; 6: a gap</span>`, ans, hold), 960, 130, inPred ? win(t, 0.1, c("ans") + 2.0, 0.3) : 0, { ay: 0 });
    vars.set(counterHtml(P, "last end", String(F.vars.last_end), { color: P.amberInk, sub: `merged ${F.vars.merged.join(", ")}` }), 1880, 300, 1, { ax: -100, ay: 0, scale: 1 + 0.08 * bump(t, c("f6"), 0.5) + 0.08 * bump(t, c("f10"), 0.5) });
    tara.set({ x: -7.4, z: 0.4, face: 1, nameOp: 0 });
  }
  return { W, frame };
}
