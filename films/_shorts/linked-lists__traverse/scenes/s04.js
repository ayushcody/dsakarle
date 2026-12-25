// s04 "Faster" (frames 3-8): the same two moves fast-forwarded with a visible step counter: visit 5 (total 8, frame 3),
// hop (4), visit 8 (16, frame 5), hop (6), visit 2 (18, frame 7). Then the trace's predict on frame 7 (next-node, the
// choice "Off the end (null)" / "Back to the head"), held 2.5 s, and the answer (frame 8): Arjun drops onto null.
import { tag, hud, text, camRig } from "./lib.js";
import { fair, line1, mono } from "./fair.js";
import { setup, rig, fposAt, ramp, win } from "./trav.js";
import { ruleCard, totalCard, bumpAt } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), total = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.6, 5.2, 16.6], look: [-0.4, 1.0, 0] },
    { t: 0.3, pos: [0.2, 5.3, 17.2], look: [0.4, 1.0, 0], d: c("f7", 9) },
    { t: c("p7", 12) - 0.2, pos: [1.8, 5.8, 15.8], look: [2.2, 2.1, 0], d: 2.6 },
  ]);
  const K = [2, 3, 4, 5, 6, 7, 8];
  const q = D.frames[7].predict;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.82, storm: 0.06, aperture: 0.0005, bloom: 0.43 }); fr.set(t, { glow: 0.2, dark: 0.05 });
    const fp = fposAt(t, K.map((k, i) => [i ? c("f" + k) : 0, k]), 0.6);
    r.set(t, fp, { chipOp: 1 - ramp(t, c("p7") - 0.4, 0.3), taraName: 1 - ramp(t, c("p7") - 0.4, 0.3) });
    const f = D.frames[Math.round(fp)];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f3") - 0.2, c("p7") - 0.3, 0.3), { ax: -50 });
    text(total, totalCard(P, f));
    hud(total, 1700, 300, win(t, 0.1, 1e9, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * bumpAt(t, [c("f3"), c("f5"), c("f7")]) });
    text(step, line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(D.frames.length - 1))}`, { size: 48 }));
    hud(step, 960, 900, win(t, c("faster") - 0.1, c("p7") - 0.3, 0.3), { ax: -50, ay: -50 });
    // predict: frame 7's question, held through the pause, then answered on frame 8
    const ans = ramp(t, c("f8"), 0.4);
    const opt = (s, ok) => `<div style="margin-top:10px;font-family:'JetBrains Mono',monospace;font-size:46px;font-weight:700;padding:6px 20px;border-radius:12px;border:3px solid ${ans > 0.5 && ok ? P.found : P.rule};color:${ans > 0.5 ? (ok ? P.foundInk : P.ink3) : P.ink}">${ans > 0.5 && ok ? "✓ " : ""}${s}</div>`;
    text(pred, `<div style="background:${P.raised};border:3px solid ${ans > 0.5 ? P.found : P.coral};border-radius:18px;padding:16px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
      <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans > 0.5 ? P.foundInk : P.coralInk}">${ans > 0.5 ? "Answer" : "Pause · what happens next?"}</div>
      <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px">Where does curr go next?</div>${q.options.map((o) => opt(o, o === q.answer)).join("")}</div>`);
    hud(pred, 960, 132, win(t, c("p7") - 0.2, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
