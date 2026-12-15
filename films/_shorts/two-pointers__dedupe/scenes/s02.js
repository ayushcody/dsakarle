// s02 "Slow and fast" (frame 0): indexes 0-9 appear on the counter's front; Tara steps to index 0 (slow), Arjun walks
// to index 1 (fast); the kept prefix (the trace's window) gets its coral frame; the rule card shows each of the Stage's
// rules in its own words (anchors init / read / compare / write) as it is named; the counter docks top right.
import { camRig } from "./lib.js";
import { setup, rig, varsCard, ruleCard, F, X, N, SIDE, E, ramp, win, lerp, clamp, tag, hud, text } from "./tp.js";

const RULES = [["slow", "init"], ["fast", "read"], ["diff", "compare"], ["new", "write"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-2.4, 2.9, 13.0], look: [-2.4, 1.4, 0.4] },
    { t: 0.2, pos: [-0.5, 3.5, 15.2], look: [-0.5, 1.55, 0], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const wl = ramp(t, c("slow") - 0.8, 1.2, E.inOut), wr = ramp(t, c("fast") - 1.6, 1.8, E.inOut);
    r.set(t, 0, {
      idxOp: ramp(t, c("index", 2), 0.5), frameOp: ramp(t, c("slow"), 0.6),
      markS: ramp(t, c("slow"), 0.5, E.outBack), markF: ramp(t, c("fast"), 0.5, E.outBack),
      taraAt: { x: lerp(X(0) - 1.2, X(0) - SIDE * 0.9, wl), face: 1, hop: 0.1 * Math.abs(Math.sin(t * 8)) * (wl > 0 && wl < 1 ? 1 : 0), nameOp: ramp(t, c("slow"), 0.5), pillDx: -0.35 },
      arjunAt: { x: lerp(X(N - 1) + 1.3, X(1) + SIDE * 0.9, wr), face: -1, hop: 0.1 * Math.abs(Math.sin(t * 8 + 1)) * (wr > 0 && wr < 1 ? 1 : 0), nameOp: ramp(t, c("fast"), 0.5), pillDx: 0.35 },
    });
    let at = null;
    RULES.forEach(([k, a]) => { if (t >= c(k) - 0.1) at = a; });
    if (at) text(rule, ruleCard(P, at));
    hud(rule, 960, 120, at ? win(t, c("slow") - 0.1, 1e9, 0.3) : 0, { ax: -50, scale: 1 + 0.04 * RULES.reduce((m, [k]) => Math.max(m, Math.sin(Math.PI * clamp((t - c(k) + 0.1) / 0.35))), 0) });
    text(vars, varsCard(P, { ...F[0], vars: { ...F[0].vars, fast: t >= c("fast") ? 1 : null } }));
    hud(vars, 1860, 150, win(t, c("slow") + 0.3, 1e9, 0.4), { ax: -100 });
  }
  return { W, frame };
}
