// s02 "Two flags" (frame 0): on "straight" the ring uncurls into the Stage's row (slots 0-5, label 'line'); front (teal)
// on 0, back (indigo) on 5. The Stage's rules appear on the rule card as they are named: init, enqueue, dequeue.
// "After five comes zero" docks at the bottom.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig } from "./cq.js";
import { line1, ruleCard, mono, ramp, win, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd, fr, c } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), after = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.6, 10.6, 14.4], look: [-0.6, 0.0, 2.4] },
    { t: c("straight", 1) - 0.2, pos: [0, 6.4, 12.8], look: [0, 1.3, 0.4], d: 2.8 },
  ]);
  const order = [["front", "init"], ["enq", "enqueue"], ["deq", "dequeue"]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.2, aperture: 0.0006, bloom: 0.45 }); bd.set(t, { glow: 0 }); fr.set(t, { glow: 0.1 });
    const curl = 1 - ramp(t, c("straight") - 0.1, 1.6, E.inOutSine);
    r.set(t, 0, { curl, notes: 0 });
    let a = null; for (const [cn, an] of order) if (t >= c(cn) - 0.2) a = an;
    if (a) text(rule, ruleCard(P, D.anchors[a]));
    hud(rule, 960, 120, win(t, c("front") - 0.2, 1e9, 0.3), { ax: -50 });
    text(after, line1(P, `after slot ${mono(String(D.K - 1), P.indigo)} comes slot ${mono("0", P.indigo)}`, { size: 52, edge: P.indigo }));
    hud(after, 960, 930, win(t, c("after") - 0.1, 1e9, 0.35), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
