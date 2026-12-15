// s02 "Shorter wall times width" (frame 0): index pills 0-8 at the boards' feet; Tara steps to board 0 (left), Arjun to
// board 8 (right); the rule card shows each of the Stage's rules in its own words (anchors init / measure / record /
// move-left) as it is named; the counter (area, most water) docks top right.
import { camRig } from "./lib.js";
import { setup, rig, varsCard, ruleCard, F, X, N, WZ, E, ramp, win, lerp, clamp, tag, hud, text } from "./tp.js";

const RULES = [["left", "init"], ["area", "measure"], ["keep", "record"], ["moves", "move-left"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.8, 2.8, 14.2], look: [-1.8, 1.3, WZ] },
    { t: 0.2, pos: [0, 3.2, 17.4], look: [0, 1.3, WZ - 0.4], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const wl = ramp(t, c("left") - 0.8, 1.2, E.inOut);
    r.set(t, 0, {
      idxOp: ramp(t, c("index", 2), 0.5), markL: ramp(t, c("left"), 0.5, E.outBack), markR: ramp(t, c("right"), 0.5, E.outBack),
      water: 1,
      taraAt: { x: lerp(X(0) - 1.1, X(0) - 0.6, wl), face: 1, nameOp: ramp(t, c("left"), 0.5), pillDx: -0.35 },
      arjunAt: { x: lerp(X(N - 1) + 1.1, X(N - 1) + 0.6, ramp(t, c("right") - 0.8, 1.2)), face: -1, nameOp: ramp(t, c("right"), 0.5), pillDx: 0.35 },
    });
    let at = null;
    RULES.forEach(([k, a]) => { if (t >= c(k) - 0.1) at = a; });
    if (at) text(rule, ruleCard(P, at));
    hud(rule, 840, 120, at ? win(t, c("left") - 0.1, 1e9, 0.3) : 0, { ax: -50, scale: 1 + 0.04 * RULES.reduce((m, [k]) => Math.max(m, Math.sin(Math.PI * clamp((t - c(k) + 0.1) / 0.35))), 0) });
    text(vars, varsCard(P, F[0]));
    hud(vars, 1860, 150, win(t, c("area") - 0.2, 1e9, 0.4), { ax: -100 });
  }
  return { W, frame };
}
