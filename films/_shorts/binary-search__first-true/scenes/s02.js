// s02 "Keep or skip" (frame 0): the board's hours drop out into nine tiles, the site's nums row (indexes 0-8). lo
// arrives under index 0, hi under index 9, one past the end (a pill says so: the Stage's own words), the coral window
// over 0-8. The rule card shows the Stage's rules as they are named: init, mid, keep, skip.
import { camRig, pill, pin } from "./lib.js";
import { setup, rig, F, N, RZ, ruleCard, counter, win, ramp, lerp, clamp, bump, tag, hud, text, E } from "./bs.js";
import D from "./data.js";

const RULES = [["lo", "init"], ["middle", "mid"], ["keep", "keep"], ["skip", "skip"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W, { arjunDx: 2.8 });
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 });
  const past = pill(W, "one past the end", { size: 44, color: P.indigo, style: `border:3px solid ${P.indigo}` });
  const tDrop = 0.3, tNums = c("nums", 2), tLo = c("lo", 4), tHi = c("hi", 5), tPast = c("past", 6);
  const cam = camRig([
    { t: 0, pos: [2.0, 3.6, 12.0], look: [0, 2.6, -1.0] },
    { t: 0.2, pos: [0.8, 5.6, 15.6], look: [0.6, 0.5, 2.0], d: 4.0 },
    { t: tLo - 0.2, pos: [0.0, 6.6, 17.4], look: [0.0, 0.3, 2.6], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, 0.3, ramp(t, tDrop, 0.6) < 0.5 ? { top: "DEPARTURES · BY HOUR", big: D.nums.join(" "), bigSize: 64 } : { top: `FIRST ≥ ${D.target}`, big: "" });
    const k = (i) => ramp(t, tDrop + 0.2 + 0.08 * i, 1.0, E.inOut);
    r.set(t, 0, {
      fade: ramp(t, tDrop, 0.35),
      morph: (i) => ({ lift: lerp(2.5, 0, k(i)), dz: lerp(-3.9, 0, k(i)) }),
      nameOp: ramp(t, tNums, 0.5), idxOp: ramp(t, tNums, 0.5), loOp: ramp(t, tLo, 0.5, E.outBack), hiOp: ramp(t, tHi, 0.5, E.outBack), winOp: ramp(t, tLo, 0.6),
      cast: 1,
    });
    pin(W, past, [r.X(F[0].hi), 1.7, RZ], win(t, tPast - 0.2, c("keep") - 0.3, 0.35), { refDist: 15 });
    let at = null;
    RULES.forEach(([cue, a]) => { if (t >= c(cue) - 0.1) at = a; });
    if (at) text(rule, ruleCard(P, at));
    hud(rule, 960, 110, at ? win(t, tLo - 0.1, 1e9, 0.3) : 0, { ax: -50, scale: 1 + 0.04 * RULES.reduce((m, [q]) => Math.max(m, Math.sin(Math.PI * clamp((t - c(q) + 0.1) / 0.35))), 0) });
    text(cnt, counter(P, [["target", String(D.target), P.coralInk], [D.gaugeLabel.toLowerCase(), String(F[0].gauge)]]));
    hud(cnt, 1860, 150, 1, { ax: -100 });
  }
  return { W, frame };
}
