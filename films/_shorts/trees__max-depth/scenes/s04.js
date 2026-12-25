// s04 "Down the right" (frames 5-14): fast-forward with a step counter through 20's subtree (5-13); then the trace's
// predict on frame 13 (what does depth(20) return?), held 2.5 s; the answer, 2, on frame 14.
import { setup, member, ruleHtml, predictHtml, stepHtml, dock, mono, moodOf, camRig, fposAt, frameAt, win, clamp } from "./tk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara");
  const rule = dock(W), pred = dock(W), step = dock(W);
  const q = D.predicts.find((p) => p.frame === 13), F13 = D.frames[13];
  const who = D.frames[14].curr, kids = D.layout.map((n, i) => (n.parent === who ? i : -1)).filter((i) => i >= 0);
  const got = kids.map((i) => F13.ann.filter((a) => a.i === i).pop().text.replace("depth ", "")); // what each side answered, from the trace
  const cam = camRig([
    { t: 0, pos: [-0.2, 3.2, 15.0], look: [-0.2, 2.4, 0] },
    { t: 0.3, pos: [0.6, 2.9, 14.4], look: [0.5, 2.2, 0], d: c("f13", 9) },
    { t: c("f13", 9) + 0.2, pos: [0.4, 3.1, 15.0], look: [0.3, 2.3, 0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.45);
    fo.set(t, {});
    const keys = [[0, 4]]; for (let k = 5; k <= 14; k++) keys.push([c("f" + k), k]);
    const fp = fposAt(t, keys, 0.4), F = R.set(t, fp);
    const tp = c("p13");
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, tp - 0.2, 0.3), { ay: 0 });
    step.set(stepHtml(P, frameAt(fp).i), 1880, 300, win(t, c("f5") - 0.3, tp - 0.2, 0.3), { ax: -100 });
    const ans = t >= c("ans") - 0.05, hold = clamp((t - tp - 0.6) / 2.4);
    pred.set(predictHtml(P, `Sides gave ${mono(got[0], P.ink, 54)} and ${mono(got[1], P.ink, 54)}. What does depth(${D.layout[who].v}) return?`,
      `${mono(q.answer, P.foundInk, 60)} &nbsp;<span style="font-size:40px;color:${P.ink2}">${q.why}</span>`, ans, hold), 960, 130, win(t, tp - 0.2, 1e9, 0.3), { ay: 0 });
    tara.set({ x: -5.0, z: 1.6, face: 1, nameOp: 0 });
  }
  return { W, frame };
}
