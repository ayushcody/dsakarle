// s04 "Found it" (frames 3-6): fast-forward with a step counter: search "20 ≠ 30" (3), both move on (4), search
// "30 = 30" in green (5, the trace's found mark). The trace's predict on frame 5 (where-prev-points), held 2.5 s; the
// answer (frame 6, bypass): 20's link lifts off 30 and arches over it onto 40, and 30 slides back off the line.
import { tag, hud, text, camRig } from "./lib.js";
import { fair, line1, mono } from "./fair.js";
import { setup, rig, fposAt, TARGET, ramp, win } from "./del.js";
import { ruleCard, goalCard } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), goal = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.6, 5.0, 15.8], look: [-0.6, 1.0, 0] },
    { t: 0.3, pos: [0.4, 5.0, 15.6], look: [0.4, 1.0, 0], d: c("f5", 6) },
    { t: c("p5", 10) - 0.2, pos: [1.0, 6.0, 15.6], look: [1.0, 2.1, -0.4], d: 2.6 },
  ]);
  const ans5 = D.frames[5].predict.answer, ansVal = D.values[ans5];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.7, storm: 0.09, aperture: 0.0005, bloom: 0.45 }); fr.set(t, { glow: 0.36, dark: 0.09 });
    const fp = fposAt(t, [[0, 2], [c("f3"), 3], [c("f4"), 4], [c("f5"), 5], [c("f6"), 6]], 0.7);
    r.set(t, fp < 5.01 ? fp : 5 + ramp(t, c("f6") + 0.2, 1.8, (x) => x));
    const f = D.frames[Math.round(fp)];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f3") - 0.2, c("p5") - 0.3, 0.3), { ax: -50 });
    text(goal, goalCard(P));
    hud(goal, 1700, 300, win(t, 0.1, c("p5") - 0.3, 0.3), { ax: -50, ay: -50 });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(D.frames.length - 1))}`, { size: 48 }));
    hud(step, 960, 900, win(t, c("faster") - 0.1, c("f5") + 0.6, 0.3), { ax: -50, ay: -50 });
    // predict: frame 5's question, held through the pause, then answered on frame 6
    const ans = ramp(t, c("f6"), 0.4);
    text(pred, `<div style="background:${P.raised};border:3px solid ${ans > 0.5 ? P.found : P.coral};border-radius:18px;padding:16px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
      <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans > 0.5 ? P.foundInk : P.coralInk}">${ans > 0.5 ? "Answer" : "Pause · what happens next?"}</div>
      <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px">${ans > 0.5 ? `${mono(D.frames[5].vars.prev)} → ${mono(ansVal, P.foundInk)} <span style="font-size:40px;color:${P.ink2}">(skips ${TARGET})</span>` : `Skip ${TARGET}: where does ${mono(D.frames[5].vars.prev)} point?`}</div></div>`);
    hud(pred, 960, 132, win(t, c("p5") - 0.2, c("f6") + 3.0, 0.35), { ax: -50 });
  }
  return { W, frame };
}
