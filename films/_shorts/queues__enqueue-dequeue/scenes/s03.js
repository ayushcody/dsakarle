// s03 "Watch it run" (frames 1-7): the first pass at full pace on the row: enqueue 4 (back arcs 5 -> 0, frame 1), dequeue
// (4 lifts off, front to 1, frame 2), dequeue on empty (refused, frame 3); then 7 2 9 5 fast-forwarded (frames 4-7)
// with the step counter. Rule card = the Stage's anchor for the frame on screen; slots in use top right.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, F, LAST } from "./cq.js";
import { counter, ruleCard, stepPill, fposAt, win, ramp, clamp } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd, fr, c } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), used = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 6.4, 12.8], look: [0, 1.3, 0.4] },
    { t: 0.3, pos: [-0.2, 6.0, 12.2], look: [-0.2, 1.3, 0.3], d: Math.max(3, c("f3", 10) - 0.5) },
    { t: c("faster", 14) - 0.4, pos: [0.5, 6.3, 12.8], look: [0.4, 1.3, 0.3], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0006, bloom: 0.47 }); bd.set(t, { glow: 0.1 }); fr.set(t, { glow: 0.15 });
    const fp = fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3], [c("f4"), 4], [c("f5"), 5], [c("f6"), 6], [c("f7"), 7]], 0.7);
    r.set(t, fp);
    const f = F[Math.min(7, Math.round(fp))], bad = f.at === "empty" || f.at === "full";
    text(rule, ruleCard(P, D.anchors[f.at], { color: bad ? P.error : P.coral, ink: bad ? P.error : P.coralInk }));
    hud(rule, 960, 120, win(t, c("f1") - 0.3, 1e9, 0.3), { ax: -50 });
    const g = f.gauge;
    text(used, counter(P, g.label, `${g.value} / ${g.max}`, { size: 76 }));
    hud(used, 1830, 300, win(t, 0.3, 1e9, 0.3), { ax: -100, ay: -50 });
    text(step, stepPill(P, f.i, LAST));
    hud(step, 960, 1000, win(t, c("faster") - 0.1, 1e9, 0.3), { ax: -50, ay: -100 });
    void clamp; void ramp;
  }
  return { W, frame };
}
