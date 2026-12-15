// s02 "A deque of candidates" (frame 0): the three deque pads come up below the row, 'deque (indexes)'; Tara walks to the
// deque's front, Arjun to his place behind the row. The Stage's rules appear on the rule card as they are named:
// init, expire, pop-back, push, record (the trace's anchors, word for word).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, X, N, DX, DZ } from "./wm.js";
import { ruleCard, ramp, win, lerp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd, fr, c } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 6.2, 12.8], look: [0, 1.0, 1.0] },
    { t: c("deque", 2) - 0.3, pos: [0, 7.6, 13.8], look: [0, 1.0, 1.6], d: 3.0 },
  ]);
  const order = [["slide", "init"], ["drop", "expire"], ["pop", "pop-back"], ["push", "push"], ["full", "record"]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0006, bloom: 0.45 }); bd.set(t, { glow: 0.05 }); fr.set(t, { glow: 0.15 });
    const dk = ramp(t, c("deque") - 0.2, 0.8, E.outBack), wk = ramp(t, c("deque") + 0.4, 1.4, E.inOut);
    r.set(t, 0, { deque: dk, win: { start: 0, end: D.k - 1 }, winOp: win(t, 0.2, c("deque"), 0.3),
      taraAt: { x: lerp(X(0) - 1.1, DX(0) - 2.0, wk), z: lerp(2.0, DZ, wk), face: 1, nameOp: ramp(t, c("deque") + 1.2, 0.4) },
      arjunAt: { x: lerp(X(N - 1) + 1.1, X(0) - 1.6, wk), z: lerp(2.0, -1.5, wk), face: wk > 0.02 && wk < 0.98 ? -1 : 1, nameOp: 0 } });
    let a = null; for (const [cn, an] of order) if (t >= c(cn) - 0.2) a = an;
    if (a) text(rule, ruleCard(P, D.anchors[a], { size: 48 }));
    hud(rule, 960, 120, win(t, c("slide") - 0.2, 1e9, 0.3), { ax: -50 });
  }
  return { W, frame };
}
