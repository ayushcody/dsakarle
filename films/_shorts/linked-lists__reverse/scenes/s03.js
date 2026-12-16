// s03 "First flip" (frames 1-5): the first pass at full pace. save (frame 1: the nxt flag plants on 2), flip (frame 2:
// 1's arrow lifts and turns round to the left null, coral), advance (frame 3: Tara onto 1, Arjun to 2). Then save
// again (frame 4) and the trace's predict on frame 4 (where-does-curr-next-point): "Pause. What happens next?", held,
// and the answer (frame 5): 2's arrow turns back to 1.
import { tag, hud, text, camRig } from "./lib.js";
import { fair, line1, counter, mono } from "./fair.js";
import { setup, rig, fposAt, X, NXL, E, ramp, win, clamp } from "./rev.js";
import D from "./data.js";

export const ruleCard = (P, f) => {
  const [name, code] = D.anchors[f.at].split(": ");
  return line1(P, `${name}<div style="font-family:'JetBrains Mono',monospace;font-size:44px;color:${P.coralInk};margin-top:4px">${code}</div>`, { size: 50, edge: P.coral });
};
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), turned = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-2.4, 4.4, 13.6], look: [-2.6, 1.1, 0] },
    { t: 0.2, pos: [-3.0, 3.8, 12.2], look: [-3.0, 1.2, 0], d: c("f2", 4) },
    { t: c("f3", 8) - 0.3, pos: [-1.8, 3.9, 12.4], look: [-1.8, 1.2, 0], d: 2.4 },
    { t: c("f4", 12) - 0.3, pos: [-0.6, 4.6, 14.2], look: [-1.0, 1.0, 0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.7, storm: 0.1, aperture: 0.0007, bloom: 0.45 }); fr.set(t, { glow: 0.45, dark: 0.14 });
    const fp = fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3], [c("f4"), 4], [c("f5"), 5]], 0.9);
    r.set(t, fp);
    const f = D.frames[Math.min(5, Math.round(fp))];
    text(rule, ruleCard(P, f));
    hud(rule, 960, 120, win(t, c("f1") - 0.2, c("p4") - 0.3, 0.3), { ax: -50 });
    text(turned, counter(P, "arrows turned", `${f.turned} / ${D.turnedMax}`, { size: 76, color: f.turned ? P.coralInk : P.ink, edge: f.turned ? P.coral : P.rule }));
    hud(turned, 1700, 150, win(t, c("f2") + 0.3, 1e9, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - c("f2") - 0.6) / 0.4)) });
    // predict: frame 4's question, held through the pause, then answered on frame 5
    const q = D.predicts.find((p) => p.frame === 4), ans = ramp(t, c("f5"), 0.4);
    text(pred, `<div style="background:${P.raised};border:3px solid ${ans > 0.5 ? P.found : P.coral};border-radius:18px;padding:16px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
      <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans > 0.5 ? P.foundInk : P.coralInk}">${ans > 0.5 ? "Answer" : "Pause · what happens next?"}</div>
      <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px">${ans > 0.5 ? `2 → ${mono("1", P.foundInk)} &nbsp;<span style="font-size:40px;color:${P.ink2}">(prev)</span>` : `2's arrow turns. Points at?`}</div></div>`);
    hud(pred, 960, 120, win(t, c("p4") - 0.2, 1e9, 0.35), { ax: -50 });
    void q; void NXL; void X; void E;
  }
  return { W, frame };
}
