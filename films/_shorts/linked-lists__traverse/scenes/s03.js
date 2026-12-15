// s03 "First step" (frames 1-2): the first pass at full pace. visit (frame 1): 3 lights coral, "+3" lifts off it and the
// total goes 0 -> 3; advance (frame 2): the arrow out of 3 lights and Arjun hops along it onto 5.
import { tag, hud, text, camRig } from "./lib.js";
import { fair, line1, counter } from "./fair.js";
import { setup, rig, fposAt, ruleParts, win, clamp } from "./trav.js";
import D from "./data.js";

export const ruleCard = (P, at) => {
  const [name, sub] = ruleParts(at);
  const mono = sub.includes("=");
  return line1(P, `${name}${sub ? `<div style="font-family:${mono ? "'JetBrains Mono',monospace" : "Inter,sans-serif"};font-size:44px;color:${P.coralInk};margin-top:4px">${sub}</div>` : ""}`, { size: 50, edge: P.coral });
};
export const totalCard = (P, f, o = {}) => counter(P, "total", String(f.vars.total), { size: 80, color: o.done ? P.foundInk : f.vars.total ? P.coralInk : P.ink, edge: o.done ? P.found : f.vars.total ? P.coral : P.rule });
export const bumpAt = (t, keys) => keys.reduce((m, k) => Math.max(m, Math.sin(Math.PI * clamp((t - k - 0.35) / 0.4))), 0);

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), total = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.6, 4.4, 14.6], look: [-1.8, 1.1, 0] },
    { t: 0.2, pos: [-2.4, 3.9, 12.8], look: [-2.6, 1.2, 0], d: c("f2", 4) },
    { t: c("f2", 6) - 0.3, pos: [-1.4, 3.9, 12.6], look: [-1.6, 1.2, 0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.85, storm: 0.05, aperture: 0.0007, bloom: 0.42 }); fr.set(t, { glow: 0.15, dark: 0.04 });
    const fp = fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2]], 0.8);
    r.set(t, fp);
    const f = D.frames[Math.round(fp)];
    text(rule, ruleCard(P, f.at === "init" ? "visit" : f.at));
    hud(rule, 960, 120, win(t, c("f1") - 0.2, c("again") + 0.6, 0.3), { ax: -50 });
    text(total, totalCard(P, f));
    hud(total, 1700, 300, win(t, 0.1, 1e9, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * bumpAt(t, [c("f1")]) });
  }
  return { W, frame };
}
