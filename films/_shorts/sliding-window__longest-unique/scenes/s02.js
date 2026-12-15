// s02 (frame 0), the picture and the rules: the world morphs into the Stage's picture. The carriage dissolves, the trees
// sink and the tiles rise (the trace's cells); with a fixed k the window rim comes down from the carriage wall to wrap k
// tiles, then empties (the trace starts with an empty window); otherwise it fades with the carriage. Tara takes left,
// Arjun right; the Stage's rules (anchors, word for word) as they are named: each cue is named after its anchor.
// Shared by the three Sliding Window shorts.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, cabin, rig, shiftOf, ZT, CAMZ, WX, ZW, X, N, CD, CH } from "./sw.js";
import { CAR } from "./rail.js";
import { ruleCard, ramp, win, lerp, clamp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const cb = cabin(W), r = rig(W, { z0: ZT });
  const rule = tag(W, "", { size: 40 });
  const morph = c("nums", 2);
  const cam = camRig([
    { t: 0, pos: [0, 2.45, CAMZ + 0.4], look: [0, 2.3, -3] },
    { t: morph - 0.3, pos: [0, CH, ZT + CD], look: [0, 0.9, ZT], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.4, aperture: 0.0004, bloom: 0.4 });
    const gone = ramp(t, morph - 0.2, 1.8);
    const sink = (i) => ramp(t, morph + 0.2 + i * 0.1, 1.0, E.in);
    cb.set(t, { shift: shiftOf(N - 3), fade: 1 - gone, rim: false, sink, anyLabel: true, labels: 1 - gone, nameOp: 1 - gone });
    // the rim comes down from the carriage wall and wraps the first k tiles, then the window starts empty
    const dk = D.k ? ramp(t, c("k", 6) - 0.6, 1.6, E.inOut) : 0, out = D.k ? ramp(t, c("init", 9) - 0.2, 0.6) : gone;
    cb.rim.set({ x0: lerp(-WX, X(0) - 0.72, dk), x1: lerp(WX, X((D.k ?? 1) - 1) + 0.72, dk), y: lerp(CAR.SILL - 0.02, 0, dk), h: lerp(CAR.TOP - CAR.SILL + 0.06, 1.05, dk),
      z: lerp(ZW + 0.06, ZT, dk), d: lerp(0.02, 1.3, dk), fade: 1 - out, glass: 0.15 * dk });
    const rise = (i) => ramp(t, morph + 0.5 + i * 0.12, 0.9, E.outBack);
    r.set(t, 0, { rise, taraOp: ramp(t, c("tara", 7) - 0.2, 0.6), arjunOp: ramp(t, c("arjun", 8) - 0.2, 0.6) });
    let a = null, at = -1;
    for (const an of Object.keys(D.anchors)) if (c(an) <= t + 0.2 && c(an) > at) { a = an; at = c(an); }
    if (a) text(rule, ruleCard(P, D.anchors[a], { size: 50 }));
    hud(rule, 960, 110, win(t, c("init") - 0.2, 1e9, 0.3), { ax: -50 });
  }
  return { W, frame };
}
