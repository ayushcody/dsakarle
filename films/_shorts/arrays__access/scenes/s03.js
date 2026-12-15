// s03 "Check, then jump" (frames 1-2): the check (frame 1: i = 3 lands, inside 0..4), the trace's predict on frame 1
// (which-address: 1003 / 1012 / 1016, held 2.5 s), and the answer (frame 2): address = 1000 + 3 x 4 = 1012.
import { camRig } from "./lib.js";
import { setup, rig, rowCam, fposAt, frameAt, line1, counter, ruleCard, predictCard, big, BX, RZ, E, ramp, win, clamp, hud, text, tag } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), idx = tag(W, "", { size: 40 }), low = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const F2 = D.frames[2].vars, I = F2.i, L = D.frames[0].cells.length - 1;
  const q = D.predicts.find((p) => p.frame === 1);
  const cam = camRig([
    { t: 0, ...rowCam(1.04) },
    { t: 0.2, ...rowCam(1, 0.15), d: 3.0 },
    { t: c("p1", 9) - 0.3, ...rowCam(0.96, 0.3, { ly: 0.4 }), d: 2.6 },
    { t: c("skip", 16) - 0.3, ...rowCam(1), d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0014, bloom: 0.4 });
    cor.set(t, { camX: 2, clock: 42 });
    const fp = fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2]], 0.8);
    const f = frameAt(fp);
    r.set(t, fp, { ann: false, hot: fp > 0.5 ? I : undefined,
      addrOp: 1, addrOf: (i) => (i === 0 ? 1 : i === I ? ramp(t, c("f2") + 0.2, 0.4) : 0), addrHot: t >= c("f2") ? I : undefined });
    // rule card (top), then the predict card over it, then the address rule
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f1") - 0.2, c("p1") - 0.3, 0.3) + win(t, c("skip") - 0.2, 1e9, 0.3), { ax: -50 });
    const ans = t >= c("f2");
    text(pred, predictCard(P, q.prompt.split(". ").pop(), q.options, ans, q.answer));
    hud(pred, 960, 120, win(t, c("p1") - 0.2, c("skip") - 0.3, 0.35), { ax: -50 });
    // the index counter (top right)
    text(idx, counter(P, "index i", String(f.vars.i), { color: P.coralInk, edge: P.coral }));
    hud(idx, 1700, 330, win(t, c("f1") + 0.3, 1e9, 0.3), { ax: -50, ay: -50 });
    // bottom: the check, then the address sum (all from the trace)
    const sum = t >= c("skip") - 0.2;
    text(low, sum
      ? line1(P, `${big(D.base, P.ink, 72)} ${big("+", P.ink3, 72)} ${big(I, P.coralInk, 72)} ${big("×", P.ink3, 72)} ${big(D.size, P.ink, 72)} ${t >= c("mul") - 0.3 ? big("= " + F2.address, P.foundInk, 72) : ""}`, { edge: t >= c("mul") - 0.3 ? P.found : P.amber })
      : line1(P, `${big(I, P.coralInk, 72)} is between ${big(0, P.ink, 72)} and ${big(L, P.ink, 72)} ${t >= c("yes") ? `<span style="color:${P.foundInk}">✓</span>` : ""}`, { edge: t >= c("yes") ? P.found : P.rule }));
    hud(low, 960, 975, win(t, c("between") - 0.2, c("p1") - 0.3, 0.3) + win(t, c("skip") - 0.2, 1e9, 0.35), { ax: -50, ay: -50 });
    void clamp; void E; void BX;
  }
  return { W, frame };
}
