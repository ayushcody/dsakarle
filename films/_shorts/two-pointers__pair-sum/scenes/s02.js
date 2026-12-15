// s02 "Two ends" (frame 0): on "As an array" the gifts shrink into the counter and the number tiles rise (nums, the
// preset's values, indexes 0-6). Tara walks to the 1 (left pointer), Arjun comes in to the 15 (right pointer). The rule
// card shows each of the Stage's rules in its own words (anchors init / compare / move-left / move-right / found) as it
// is named; the counter (target, looks) docks top right.
import { camRig } from "./lib.js";
import { gifts, X } from "./market.js";
import { setup, rig, varsCard, counterRows, ruleCard, F, E, ramp, win, lerp, clamp, tag, hud, text, SIDE } from "./tp.js";
import D from "./data.js";

const RULES = [["left", "init"], ["add", "compare"], ["small", "move-left"], ["big", "move-right"], ["equal", "found"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const gf = gifts(W, D.nums);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-2.0, 2.8, 12.4], look: [-1.7, 1.7, 0.4] },
    { t: 0.2, pos: [0, 3.3, 13.6], look: [0, 1.45, 0], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const m0 = c("array", 0.4);
    const mk = (i) => ramp(t, m0 + 0.12 * i, 0.8, E.inOut);
    gf.set(t, { each: (i) => ({ scale: lerp(1, 0.2, mk(i)), fade: 1 - ramp(t, m0 + 0.12 * i + 0.45, 0.35), tagOp: 1 - mk(i) }) });
    // Tara walks from the stall's end to the left pointer; Arjun walks in from the right
    const wl = ramp(t, c("left") - 0.6, 1.2, E.inOut), wr = ramp(t, c("right") - 1.2, 1.6, E.inOut);
    r.set(t, 0, {
      morph: (i) => { const k = ramp(t, m0 + 0.12 * i + 0.3, 0.7, E.outBack); return { fade: clamp(k * 1.4), scale: lerp(0.3, 1, k) }; },
      idxOp: ramp(t, c("index", 3), 0.5), nameOp: ramp(t, c("nums", 2), 0.5),
      markL: ramp(t, c("left"), 0.5, E.outBack), markR: ramp(t, c("right"), 0.5, E.outBack),
      taraAt: { x: lerp(X(0) - 1.4, X(0) - SIDE, wl), face: 1, hop: 0.1 * Math.abs(Math.sin(t * 8)) * (wl > 0 && wl < 1 ? 1 : 0), nameOp: ramp(t, c("left"), 0.5) },
      arjunAt: { x: lerp(X(6) + 4.5, X(6) + SIDE, wr), face: -1, fade: ramp(t, c("right") - 1.2, 0.5), hop: 0.1 * Math.abs(Math.sin(t * 8 + 1)) * (wr > 0 && wr < 1 ? 1 : 0), nameOp: ramp(t, c("right"), 0.5) },
    });
    // the rule card: the Stage's words for each rule as it is named
    let at = null;
    RULES.forEach(([cueName, a]) => { if (t >= c(cueName) - 0.1) at = a; });
    if (at) text(rule, ruleCard(P, at));
    hud(rule, 960, 120, at ? win(t, c("left") - 0.1, 1e9, 0.3) : 0, { ax: -50, scale: 1 + 0.04 * RULES.reduce((m, [k]) => Math.max(m, Math.sin(Math.PI * clamp((t - c(k) + 0.1) / 0.35))), 0) });
    text(vars, varsCard(P, counterRows(P, F[0])));
    hud(vars, 1860, 150, win(t, c("nums", 2) + 0.4, 1e9, 0.4), { ax: -100 });
  }
  return { W, frame };
}
