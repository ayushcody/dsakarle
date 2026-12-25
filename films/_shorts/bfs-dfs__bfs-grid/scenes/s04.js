// s04 "Faster" (frames 9-35): fast-forwarded with "▸▸ step N of 36" (bottom). The twos pop and stamp threes; the first
// three, (1,2), stamps two fours. The trace's predict on frame 23 (next-from-queue: queue 2,1 · 1,3 · 2,2, answer 2,1),
// held 2.5 s; then (2,1) pops (frame 24), the fours pop and E gets 5 (frame 30), the last checks are skipped (31-35).
import { setup, member, ruleHtml, counterHtml, stepHtml, predictHtml, dock, mono, camRig, fposAt, cueKeys, frameAt, win, ramp, clamp } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";
import { TX, TZ } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 33 });
  const R = rig(W);
  const tara = member(W, "Tara");
  const rule = dock(W), cnt = dock(W), step = dock(W), pred = dock(W);
  const q = D.predicts.find((p) => p.frame === 23), Q23 = D.frames[23].parts[1].cells;
  const val = (k) => { const [r, cc] = k.split(",").map(Number); return D.frames[23].parts[0].rows[r][cc]; };
  const cam = camRig([
    { t: 0, pos: [0.2, 11.4, 10.6], look: [0.2, -0.4, -2.9] },
    { t: 0.2, ...CAM_RUN, d: c("f23", 8) - 0.2 },
    { t: c("ans", 12) + 0.6, pos: [0.4, 11.6, 10.8], look: [0.4, -0.4, -2.9], d: 5 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.55);
    const fp = fposAt(t, cueKeys(c, 8, 35, [[0, 8]]), 0.35);
    const ans = t >= c("ans") - 0.05;
    const F = R.set(t, fp, { qTint: t >= c("p23") && !ans ? { [q.answer]: P.indigo } : ans && frameAt(fp).i <= 24 ? { [q.answer]: P.found } : {} });
    const inPred = t >= c("p23") - 0.2 && t < c("ans") + 2.2;
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, c("p23") - 0.2, 0.3) + win(t, c("ans") + 2.2, 1e9, 0.3), { ay: 0 });
    const hold = clamp((t - c("p23") - 0.8) / 2.4);
    const opts = Q23.map((k) => `${mono(k, P.indigo, 50)}<span style="font-size:34px;color:${P.ink3}"> (${val(k)})</span>`).join(`<span style="color:${P.ink3}"> · </span>`);
    pred.set(predictHtml(P, `Queue ${opts}: next out?`, `${mono(q.answer, P.foundInk, 58)} &nbsp;<span style="font-size:40px;color:${P.ink2}">joined first: the three</span>`, ans, hold), 960, 130, inPred ? win(t, c("p23") - 0.2, c("ans") + 2.2, 0.3) : 0, { ay: 0 });
    cnt.set(counterHtml(P, D.gaugeLabel, `${F.gauge}`, {}), 1880, 330, 1, { ax: -100, ay: 0 });
    const i = frameAt(fp).i;
    step.set(stepHtml(P, i), 1880, 1010, win(t, c("faster", 0.3), 1e9, 0.3) * (inPred ? 0 : 1), { ax: -100 });
    tara.set({ x: TX, z: TZ, face: 1, nameOp: 0 });
    void ramp;
  }
  return { W, frame };
}
