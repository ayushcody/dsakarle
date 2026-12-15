// s04 "On with the scan" (frames 9-27): the trace's predict on frame 9 (new-island at (0,1); answer Already counted),
// held 2.5 s; the answer (frame 10, it carries A). Then fast-forward with "▸▸ step N of 28": skip (1,0), (1,1); B at
// (1,4) (15-17), C at (2,2) (18-20), D at (3,3) fills (3,4) (21-25), (3,4) already counted (26-27).
import { setup, member, ruleHtml, counterHtml, stepHtml, predictHtml, dock, mono, camRig, fposAt, cueKeys, frameAt, win, clamp, bump } from "./tk.js";
import { rig, CAM_RUN, TX, TZ } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 44, laneZ: 6.6 });
  const R = rig(W);
  const tara = member(W, "Tara");
  const rule = dock(W), cnt = dock(W), step = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 9), at = q.prompt.match(/\(\d,\d\)/)[0];
  const cam = camRig([
    { t: 0, ...CAM_RUN },
    { t: 0.2, pos: [-0.6, 10.6, 10.8], look: [-0.6, -0.3, -2.6], d: 3 },
    { t: c("faster", 8) - 0.3, ...CAM_RUN, d: 3 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.45);
    const fp = fposAt(t, cueKeys(c, 9, 27, [[0, 9]]), 0.35);
    const F = R.set(t, fp, {});
    const ans = t >= c("ans") - 0.05, inPred = t < c("ans") + 2.0;
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, c("ans") + 2.0, 1e9, 0.3), { ay: 0 });
    const hold = clamp((t - c("p9") - 0.8) / 2.4);
    pred.set(predictHtml(P, `Scan at ${mono(at, P.teal, 54)}: new island, or counted?`, `${mono(q.answer, P.foundInk, 54)} &nbsp;<span style="font-size:40px;color:${P.ink2}">it carries A</span>`, ans, hold), 960, 130, inPred ? win(t, 0.1, c("ans") + 2.0, 0.3) : 0, { ay: 0 });
    const n = F.vars.count, born = D.frames.findIndex((f) => f.vars.count === n);
    cnt.set(counterHtml(P, "islands", String(n), { color: P.foundInk }), 1880, 280, 1, { ax: -100, ay: 0, scale: 1 + 0.1 * bump(t, c("f" + born, -9), 0.5) });
    step.set(stepHtml(P, frameAt(fp).i), 1880, 1010, win(t, c("faster", 8), 1e9, 0.3), { ax: -100 });
    tara.set({ x: TX, z: TZ, face: 1, nameOp: 0 });
  }
  return { W, frame };
}
