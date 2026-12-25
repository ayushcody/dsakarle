// s04 "Back, and on" (frames 11-24): the trace's predict on frame 11 (backtrack-or-go at node 2; answer Backtrack), held
// 2.5 s; the answer (frame 12): the top plate lifts off and the string winds back to 3. Then fast-forward with
// "▸▸ step N of 25": dive to 4 and back (13-16), dive to 5 and back (17-20), the calls unwind to 0 and the pile empties (21-24).
import { setup, ruleHtml, counterHtml, stepHtml, predictHtml, dock, mono, camRig, fposAt, cueKeys, frameAt, win, clamp } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 36, laneZ: 6.6 });
  const R = rig(W);
  const rule = dock(W), cnt = dock(W), step = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 11);
  const cam = camRig([
    { t: 0, pos: [0.0, 10.4, 12.6], look: [0.0, 0.2, -0.4] },
    { t: 0.2, pos: [-0.8, 9.4, 11.6], look: [-0.6, 0.2, -0.6], d: 3.0 },
    { t: c("faster", 8) - 0.3, ...CAM_RUN, d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.85, { bloom: 0.5 });
    const fp = fposAt(t, cueKeys(c, 11, 24, [[0, 11]]), 0.4);
    const { Fr } = R.set(t, fp, {});
    const ans = t >= c("ans") - 0.05, inPred = t < c("ans") + 2.0;
    rule.set(ruleHtml(P, Fr.at), 960, 130, win(t, c("ans") + 2.0, 1e9, 0.3), { ay: 0 });
    const hold = clamp((t - c("p11") - 0.8) / 2.4);
    pred.set(predictHtml(P, `Arjun is on ${mono("2", P.coralInk, 56)}: go deeper, or go back?`, `${mono("Back", P.foundInk, 58)} &nbsp;<span style="font-size:40px;color:${P.ink2}">nothing new left at 2</span>`, ans, hold), 960, 130, inPred ? win(t, 0.1, c("ans") + 2.0, 0.3) : 0, { ay: 0 });
    const ord = Fr.vars.order ? Fr.vars.order.replace(/, /g, " ") : "–";
    cnt.set(counterHtml(P, "visit order", ord, { size: 64 }), 1880, 280, 1, { ax: -100, ay: 0 });
    step.set(stepHtml(P, frameAt(fp).i), 1880, 1010, win(t, c("faster", 8), 1e9, 0.3), { ax: -100 });
    void q;
  }
  return { W, frame };
}
