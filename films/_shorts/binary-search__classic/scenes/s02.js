// s02 "Look in the middle" (frame 0): the board's numbers drop out into nine cream tiles, the site's nums row (indexes
// 0-8). lo arrives under index 0 (Tara's end), hi under 8 (Arjun's end), the coral window around all of them. The
// rule card shows the Stage's rules as they are named: init, mid, go-right, go-left. Candidates left: the trace's gauge.
import { camRig } from "./lib.js";
import D from "./data.js";
import { setup, rig, F, N, ruleCard, counter, win, ramp, lerp, clamp, bump, tag, hud, text, E } from "./bs.js";

const RULES = [["lo", "init"], ["middle", "mid"], ["small", "go-right"], ["big", "go-left"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 });
  const tDrop = 0.3, tLook = c("look", 3), tNums = c("nums", 6), tLo = c("lo", 8), tHi = c("hi", 9);
  const MID = F[1].mid; // the first middle the trace looks at
  const cam = camRig([
    { t: 0, pos: [2.0, 3.6, 12.0], look: [0, 2.6, -1.0] },
    { t: 0.2, pos: [0.6, 5.6, 15.6], look: [0.4, 0.5, 2.0], d: 4.2 },
    { t: tLo - 0.4, pos: [0.2, 6.2, 16.0], look: [0.2, 0.3, 2.6], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const out = ramp(t, tDrop, 0.6);
    world(t, 0.35, out < 0.5 ? { top: "TRAINS · SMALLEST FIRST", big: D.nums.join(" "), bigSize: 64 } : { top: `FIND ${D.target}`, big: "" });
    const k = (i) => ramp(t, tDrop + 0.2 + 0.08 * i, 1.0, E.inOut);
    r.set(t, 0, {
      fade: ramp(t, tDrop, 0.35),
      morph: (i) => ({ lift: lerp(2.5, 0, k(i)), dz: lerp(-3.9, 0, k(i)) }),
      lift: (i) => (i === MID ? 0.35 * bump(t, tLook, 1.0) : 0),
      nameOp: ramp(t, tNums, 0.5), idxOp: ramp(t, tNums, 0.5), loOp: ramp(t, tLo, 0.5, E.outBack), hiOp: ramp(t, tHi, 0.5, E.outBack), winOp: ramp(t, tLo, 0.6),
      cast: 1,
    });
    let at = null;
    RULES.forEach(([cue, a]) => { if (t >= c(cue) - 0.1) at = a; });
    if (at) text(rule, ruleCard(P, at));
    hud(rule, 960, 110, at ? win(t, tLo - 0.1, 1e9, 0.3) : 0, { ax: -50, scale: 1 + 0.04 * RULES.reduce((m, [q]) => Math.max(m, Math.sin(Math.PI * clamp((t - c(q) + 0.1) / 0.35))), 0) });
    text(cnt, counter(P, [["target", String(F[0].vars.target), P.coralInk], [D.gaugeLabel.toLowerCase(), String(F[0].gauge)]]));
    hud(cnt, 1860, 150, 1, { ax: -100 });
  }
  return { W, frame };
}
