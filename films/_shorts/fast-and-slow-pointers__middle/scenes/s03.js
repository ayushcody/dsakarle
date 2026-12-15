// s03 "Lap one" (frames 1-2), full pace: check (1: fast has a next); move (2): slow to 2 on its own words, fast jumps two
// stones to 3. The values card (the trace's vars) top right, the rule card (anchors) top centre.
import { setup, rig, keysFor, fposAt, frameAt, ruleCard, valuesCard, tag, hud, text, camRig, X, E, win } from "./fs.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vals = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.9, 8.2, 20.6], look: [-0.9, -1.1, -1.2] },
    { t: 0.2, pos: [X(1) - 0.6, 5.6, 14.6], look: [X(1) - 0.2, 0.3, -0.8], d: 3.0 },
    { t: c("f2", 6) - 0.2, pos: [X(1) + 0.8, 5.8, 15.0], look: [X(1) + 0.8, 0.2, -0.8], d: 3.0 },
  ]);
  const K = keysFor(c, 0, 1, 2);
  const KS = K.map(([t0, f, d]) => [f === 2 ? c("s2") : t0, f, d]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.55, storm: 0.05, haze: 0.3, glow: 0.35 });
    const fp = fposAt(t, K, 0.8), fs = fposAt(t, KS, 0.7);
    r.set(t, fp, { fposSlow: fs });
    const f = frameAt(fp);
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f1") - 0.2, 1e9, 0.3), { ax: -50 });
    text(vals, valuesCard(P, f, { fs: frameAt(fs) }));
    hud(vals, 1880, 250, win(t, 0.2, 1e9, 0.3), { ax: -100 });
    void E;
  }
  return { W, frame };
}
