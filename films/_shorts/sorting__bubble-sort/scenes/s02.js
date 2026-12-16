// s02 "The picture + the rule" (frame 0): on "As an array" the askew cards straighten onto the row's slots and the
// index digits appear; Tara and Arjun walk to their variables (frame 0's first values, carried from the trace); the rule
// card shows each of the Stage's rules in its own words (anchors) as it is named; the counter docks top right.
// Same file in the three simple-sort shorts.
import { camRig } from "./lib.js";
import { setup, rig, varsCard, counterRows, ruleCard, RULEX, messy, F, X, G, N, ROLE, E, ramp, win, lerp, clamp, tag, hud, text } from "./srt.js";
import D from "./data.js";

const RULES = {
  "bubble-sort": [["compare", "compare"], ["swap", "swap"], ["end", "check"], ["pass", "pass"], ["early", "early"]],
  "selection-sort": [["tara", "outer"], ["arjun", "scan"], ["newmin", "newmin"], ["swap", "swap"]],
  "insertion-sort": [["first", "init"], ["tara", "pick"], ["arjun", "compare"], ["slide", "shift"], ["drop", "place"]],
}[D.algo];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { seed: 14 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.9, 2.6, 8.6], look: [-1.9, 1.2, 0.4] },
    { t: 0.2, pos: [0, 4.2, 11.5], look: [0, 1.4, 0], d: 4.0 },
  ]);
  const t0x = ROLE.taraX(F.map((f) => f.vars[ROLE.tara]).find((v) => v !== null && v !== undefined) ?? 0);
  const a0x = ROLE.arjunX(F.map((f) => f.vars[ROLE.arjun]).find((v) => v !== null && v !== undefined) ?? 0);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const m0 = c("array", 0.4);
    const wt = ramp(t, c("tara") - 1.0, 1.3, E.inOut), wa = ramp(t, c("arjun") - 1.3, 1.6, E.inOut);
    const hopT = 0.1 * Math.abs(Math.sin(t * 8)) * (wt > 0 && wt < 1 ? 1 : 0), hopA = 0.1 * Math.abs(Math.sin(t * 8 + 1)) * (wa > 0 && wa < 1 ? 1 : 0);
    r.set(t, 0, {
      idxOp: ramp(t, c("nums", 1.5), 0.5), slotOp: ramp(t, m0 + 0.3, 0.6),
      winOp: D.algo === "insertion-sort" ? ramp(t, c("first", 1e9), 0.5) : 1,
      strips: 1, keyLabel: 0,
      each: (n, s) => { const k = ramp(t, m0 + 0.1 * n, 0.8, E.inOut), m = messy(n); return { ...s, x: s.x + m.dx * (1 - k), z: s.z + m.dz * (1 - k), rz: m.rz * (1 - k), tint: null, tintK: 0, color: P.ink }; },
      taraAt: { x: lerp(X(0) - G / 2 - 0.75, t0x, wt), face: 1, hop: hopT, nameOp: ramp(t, c("tara"), 0.5) },
      arjunAt: { x: lerp(X(N - 1) + 3.6, a0x, wa), face: -1, hop: hopA, fade: ramp(t, c("arjun") - 1.3, 0.5), nameOp: ramp(t, c("arjun"), 0.5) },
    });
    let at = null;
    RULES.forEach(([cueName, a]) => { if (t >= c(cueName) - 0.1) at = a; });
    if (at) text(rule, ruleCard(P, at));
    hud(rule, RULEX, 120, at ? win(t, c(RULES[0][0]) - 0.1, 1e9, 0.3) : 0, { ax: -50, scale: 1 + 0.04 * RULES.reduce((m, [k]) => Math.max(m, Math.sin(Math.PI * clamp((t - c(k) + 0.1) / 0.35))), 0) });
    text(vars, varsCard(P, counterRows(P, F[0])));
    hud(vars, 1860, 100, win(t, c("nums", 1.5) + 0.4, 1e9, 0.4), { ax: -100 });
  }
  return { W, frame };
}
