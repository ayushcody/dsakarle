// s04 "From above" (frame 4, link-curr), the SIGNATURE: the film cuts to a bird's-eye view straight down on the fair.
// 20's link lifts off 30 and swings onto 25 on the siding (the trace's link n1 -> n4); links changed 2 (the trace's
// written links); then a found-green line runs the new route head -> 10 -> 20 -> 25 -> 30 -> 40 -> null, bending
// through the siding like a map. Arjun's line: two links changed, no carriage moved.
import { tag, hud, text, camRig } from "./lib.js";
import { fair, counter } from "./fair.js";
import { setup, rig, ramp, win, clamp } from "./ins.js";
import { ruleCard } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), changed = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.2, 17.6, 6.4], look: [0.0, 0, 1.0] },
    { t: 0.1, pos: [0.2, 16.8, 5.6], look: [0.2, 0, 1.0], d: 9 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.9, storm: 0.04, aperture: 0.0003, bloom: 0.42 }); fr.set(t, { glow: 0.05, dark: 0.02 });
    // the swing at a slow, readable pace (2 s), then the green route
    const fp = 3 + ramp(t, c("f4") + 0.3, 2.0, (x) => x);
    const wave = t < c("above") ? -1 : clamp((t - c("above")) / 0.4, 0, 5.2);
    const tt = c("arjun"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.35 : 0;
    r.set(t, fp, { wave, arjunHop: hop });
    text(rule, ruleCard(P, "link-curr"));
    hud(rule, 960, 120, win(t, c("f4") - 0.2, 1e9, 0.3), { ax: -50 });
    const f = D.frames[Math.round(fp)];
    text(changed, counter(P, "links changed", String(f.changedSoFar), { size: 80, color: f.changedSoFar === 2 ? P.coralInk : P.ink, edge: P.coral }));
    hud(changed, 1700, 300, win(t, 0.3, 1e9, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - c("f4") - 1.6) / 0.4)) });
  }
  return { W, frame };
}
