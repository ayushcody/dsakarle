// s03 "In step" (frames 1-2): the first pass at full pace. search (frame 1): "10 ≠ 30" beside curr (the trace's curr
// value against the preset target); advance (frame 2): both hop forward together, Tara onto 10, Arjun onto 20.
import { tag, hud, text, camRig } from "./lib.js";
import { fair, line1, counter, mono } from "./fair.js";
import { setup, rig, fposAt, ruleParts, TARGET, win } from "./del.js";
import D from "./data.js";

export const ruleCard = (P, at) => {
  const [name, sub] = ruleParts(at);
  return line1(P, `${name}${sub ? `<div style="font-family:${sub.includes("=") ? "'JetBrains Mono',monospace" : "Inter,sans-serif"};font-size:44px;color:${P.coralInk};margin-top:4px">${sub}</div>` : ""}`, { size: 50, edge: P.coral });
};
export const goalCard = (P) => counter(P, "delete", String(TARGET), { size: 80, color: P.coralInk, edge: P.coral });

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), goal = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.6, 4.6, 15.0], look: [-1.8, 1.1, 0] },
    { t: 0.2, pos: [-2.4, 4.0, 13.2], look: [-2.6, 1.2, 0], d: c("f2", 4) },
    { t: c("f2", 6) - 0.3, pos: [-1.4, 4.0, 13.2], look: [-1.4, 1.2, 0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.72, storm: 0.08, aperture: 0.0007, bloom: 0.44 }); fr.set(t, { glow: 0.32, dark: 0.08 });
    const fp = fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2]], 0.8);
    r.set(t, fp);
    const f = D.frames[Math.round(fp)];
    text(rule, ruleCard(P, f.at === "init" ? "search" : f.at));
    hud(rule, 960, 120, win(t, c("f1") - 0.2, 1e9, 0.3), { ax: -50 });
    text(goal, goalCard(P));
    hud(goal, 1700, 300, win(t, 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
    void mono;
  }
  return { W, frame };
}
